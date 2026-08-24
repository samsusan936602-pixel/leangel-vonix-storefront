import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { buildCheckoutSessionParams } from "./stripe-checkout.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || process.env.STRIPE_API_PORT || 3002);
const SITE_ORIGIN = process.env.PUBLIC_SITE_URL || "https://voneliace.com";
const SUPPORT_EMAIL = process.env.ORDER_NOTIFICATION_EMAIL || "support@voneliace.com";
const FROM_EMAIL = process.env.ORDER_NOTIFICATION_FROM || "support@voneliace.com";
const FROM_NAME = process.env.ORDER_NOTIFICATION_FROM_NAME || "VONELIA Support";
const CATALOG_PATH = process.env.CATALOG_PATH || resolve(__dirname, "../src/data/public-catalog.json");
const STRIPE_API_BASE = "https://api.stripe.com/v1";
const STRIPE_API_VERSION = "2026-03-25.dahlia";

let catalogCache;

async function readJsonBody(req, limitBytes = 1_000_000) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > limitBytes) throw Object.assign(new Error("Request body is too large."), { statusCode: 413 });
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks).toString("utf8");
  return body ? JSON.parse(body) : {};
}

async function readRawBody(req, limitBytes = 2_000_000) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > limitBytes) throw Object.assign(new Error("Request body is too large."), { statusCode: 413 });
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

async function loadCatalog() {
  if (!catalogCache) {
    catalogCache = JSON.parse(await readFile(CATALOG_PATH, "utf8"));
  }
  return catalogCache;
}

function appendFormValue(form, key, value) {
  if (value === undefined || value === null) return;
  if (Array.isArray(value)) {
    value.forEach((entry, index) => appendFormValue(form, `${key}[${index}]`, entry));
    return;
  }
  if (typeof value === "object") {
    Object.entries(value).forEach(([childKey, childValue]) => appendFormValue(form, `${key}[${childKey}]`, childValue));
    return;
  }
  form.append(key, String(value));
}

function toFormBody(params) {
  const form = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => appendFormValue(form, key, value));
  return form;
}

async function stripeRequest(path, { method = "POST", params } = {}) {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) throw Object.assign(new Error("Stripe secret key is not configured."), { statusCode: 500 });
  const response = await fetch(`${STRIPE_API_BASE}/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Stripe-Version": STRIPE_API_VERSION,
      ...(method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: method === "POST" && params ? toFormBody(params) : undefined,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.message || "Stripe request failed.";
    throw Object.assign(new Error(message), { statusCode: response.status, stripeError: payload?.error });
  }
  return payload;
}

function verifyStripeSignature(rawBody, signatureHeader, secret) {
  if (!signatureHeader || !secret) return false;
  const parts = Object.fromEntries(signatureHeader.split(",").map((part) => {
    const [key, ...rest] = part.split("=");
    return [key, rest.join("=")];
  }));
  if (!parts.t || !parts.v1) return false;
  const expected = createHmac("sha256", secret).update(`${parts.t}.${rawBody.toString("utf8")}`).digest("hex");
  const received = Buffer.from(parts.v1, "hex");
  const computed = Buffer.from(expected, "hex");
  return received.length === computed.length && timingSafeEqual(received, computed);
}

async function sendOrderNotification(session) {
  if (!process.env.BREVO_API_KEY) return;
  const amount = session.amount_total ? `$${(session.amount_total / 100).toFixed(2)}` : "unknown total";
  const orderNumber = session.payment_intent || session.id;
  const subject = `New VONELIA order paid: ${orderNumber}`;
  const textContent = [
    "A Stripe Checkout payment completed.",
    `Session: ${session.id}`,
    `Amount: ${amount} ${String(session.currency || "usd").toUpperCase()}`,
    `Customer: ${session.customer_details?.email || session.customer_email || "unknown"}`,
    `Stripe Dashboard: https://dashboard.stripe.com/payments/${session.payment_intent}`,
  ].join("\n");
  await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: { email: FROM_EMAIL, name: FROM_NAME },
      to: [{ email: SUPPORT_EMAIL }],
      subject,
      textContent,
    }),
  });
}

async function handleCreateCheckoutSession(req, res) {
  const body = await readJsonBody(req);
  const catalog = await loadCatalog();
  const params = buildCheckoutSessionParams({
    origin: SITE_ORIGIN,
    catalog,
    cartLines: body.lines,
    customerEmail: body.fields?.email || body.email,
  });
  const session = await stripeRequest("checkout/sessions", { params });
  if (!session.client_secret) {
    throw Object.assign(new Error("Stripe did not return an embedded checkout client secret."), { statusCode: 502 });
  }
  sendJson(res, 200, {
    clientSecret: session.client_secret,
    sessionId: session.id,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  });
}

async function handleSessionStatus(url, res) {
  const sessionId = url.searchParams.get("session_id");
  if (!sessionId || !sessionId.startsWith("cs_")) {
    sendJson(res, 400, { error: "A valid Checkout Session id is required." });
    return;
  }
  const session = await stripeRequest(`checkout/sessions/${encodeURIComponent(sessionId)}`, { method: "GET" });
  sendJson(res, 200, {
    id: session.id,
    status: session.status,
    paymentStatus: session.payment_status,
    customerEmail: session.customer_details?.email || session.customer_email,
    amountTotal: session.amount_total,
    currency: session.currency,
  });
}

async function handleWebhook(req, res) {
  const rawBody = await readRawBody(req);
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!verifyStripeSignature(rawBody, req.headers["stripe-signature"], webhookSecret)) {
    sendJson(res, 400, { error: "Invalid Stripe webhook signature." });
    return;
  }
  const event = JSON.parse(rawBody.toString("utf8"));
  if (event.type === "checkout.session.completed") {
    await sendOrderNotification(event.data.object).catch((error) => {
      console.error("Order notification failed:", error);
    });
  }
  sendJson(res, 200, { received: true });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(payload));
}

function sendError(res, error) {
  const statusCode = Number(error.statusCode || error.status || 500);
  sendJson(res, statusCode >= 400 && statusCode < 600 ? statusCode : 500, {
    error: statusCode >= 500 ? "Payment service is temporarily unavailable." : error.message,
    detail: process.env.NODE_ENV === "production" ? undefined : error.message,
  });
}

createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", SITE_ORIGIN);
    if (req.method === "POST" && url.pathname === "/api/stripe/checkout-session") {
      await handleCreateCheckoutSession(req, res);
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/stripe/session") {
      await handleSessionStatus(url, res);
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/stripe/webhook") {
      await handleWebhook(req, res);
      return;
    }
    sendJson(res, 404, { error: "Not found." });
  } catch (error) {
    sendError(res, error);
  }
}).listen(PORT, "127.0.0.1", () => {
  console.log(`VONELIA Stripe API listening on 127.0.0.1:${PORT}`);
});
