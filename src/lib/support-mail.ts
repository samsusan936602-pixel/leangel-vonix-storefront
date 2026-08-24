import { randomBytes } from "node:crypto";
import type { ValidContactRequest } from "./contact-contract";

export type SupportDeliveryResult = {
  requestId: string;
  notificationMessageId: string;
  acknowledgementMessageId?: string;
  acknowledgementDelivered: boolean;
};

type DeliveryDeps = {
  fetch?: typeof fetch;
  now?: Date;
  randomHex?: () => string;
  logger?: Pick<Console, "error">;
};

const topicLabels: Record<ValidContactRequest["topic"], string> = {
  order: "Order support",
  returns: "Returns and refunds",
  warranty: "Warranty",
  privacy: "Privacy request",
  accessibility: "Accessibility feedback",
  other: "Other"
};

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing server email configuration: ${name}`);
  return value;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char] ?? char));
}

async function sendBrevo(body: Record<string, unknown>, fetchImpl: typeof fetch): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetchImpl("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": requiredEnv("BREVO_API_KEY"),
        "content-type": "application/json"
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    if (!response.ok) throw new Error(`Brevo delivery failed with status ${response.status}`);
    const data = await response.json() as { messageId?: string };
    if (!data.messageId) throw new Error("Brevo delivery returned no message ID");
    return data.messageId;
  } finally {
    clearTimeout(timer);
  }
}

export async function deliverSupportRequest(
  request: ValidContactRequest,
  deps: DeliveryDeps = {}
): Promise<SupportDeliveryResult> {
  const fetchImpl = deps.fetch ?? fetch;
  const now = deps.now ?? new Date();
  const randomHex = deps.randomHex ?? (() => randomBytes(4).toString("hex").toUpperCase());
  const logger = deps.logger ?? console;
  const requestId = `LR-${now.toISOString().slice(0, 10).replaceAll("-", "")}-${randomHex()}`;
  const sender = {
    name: requiredEnv("SUPPORT_FROM_NAME"),
    email: requiredEnv("SUPPORT_FROM_EMAIL")
  };
  const inbox = requiredEnv("SUPPORT_INBOX_EMAIL");
  const topic = topicLabels[request.topic];
  const orderLine = request.orderNumber ? `Order number: ${request.orderNumber}\n` : "";
  const internalText = [
    `Request ID: ${requestId}`,
    `Topic: ${topic}`,
    `Customer: ${request.name}`,
    `Email: ${request.email}`,
    orderLine.trimEnd(),
    "",
    "Message:",
    request.message
  ].filter((line, index) => line || index >= 5).join("\n");
  const internalHtml = `<h1>New support request</h1>
    <p><strong>Request ID:</strong> ${escapeHtml(requestId)}</p>
    <p><strong>Topic:</strong> ${escapeHtml(topic)}</p>
    <p><strong>Customer:</strong> ${escapeHtml(request.name)} &lt;${escapeHtml(request.email)}&gt;</p>
    ${request.orderNumber ? `<p><strong>Order number:</strong> ${escapeHtml(request.orderNumber)}</p>` : ""}
    <h2>Message</h2><p>${escapeHtml(request.message).replaceAll("\n", "<br>")}</p>`;

  let notificationMessageId: string;
  try {
    notificationMessageId = await sendBrevo({
      sender,
      to: [{ email: inbox, name: "LEANGEL VONIX Support Inbox" }],
      replyTo: { email: request.email, name: request.name },
      subject: `[${requestId}] ${topic}`,
      textContent: internalText,
      htmlContent: internalHtml,
      tags: ["support-notification"]
    }, fetchImpl);
  } catch (error) {
    logger.error("Support notification delivery failed", { requestId, topic: request.topic });
    throw new Error("Support notification delivery failed", { cause: error });
  }

  const acknowledgementText = `Hi ${request.name},\n\nWe received your ${topic.toLowerCase()} request. Your request ID is ${requestId}. A support team member will review it and reply by email. If photos are needed, reply to this email and attach them.\n\nLEANGEL VONIX Support`;
  const acknowledgementHtml = `<p>Hi ${escapeHtml(request.name)},</p><p>We received your ${escapeHtml(topic.toLowerCase())} request.</p><p><strong>Request ID:</strong> ${escapeHtml(requestId)}</p><p>A support team member will review it and reply by email. If photos are needed, reply to this email and attach them.</p><p>LEANGEL VONIX Support</p>`;

  try {
    const acknowledgementMessageId = await sendBrevo({
      sender,
      to: [{ email: request.email, name: request.name }],
      replyTo: sender,
      subject: `We received your request ${requestId}`,
      textContent: acknowledgementText,
      htmlContent: acknowledgementHtml,
      tags: ["support-acknowledgement"]
    }, fetchImpl);
    return { requestId, notificationMessageId, acknowledgementMessageId, acknowledgementDelivered: true };
  } catch {
    logger.error("Support acknowledgement delivery failed", { requestId, topic: request.topic });
    return { requestId, notificationMessageId, acknowledgementDelivered: false };
  }
}
