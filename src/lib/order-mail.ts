import type Stripe from "stripe";

type OrderNotificationInput = {
  session: Stripe.Checkout.Session;
  lineItems?: Stripe.ApiList<Stripe.LineItem>;
};

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing server email configuration: ${name}`);
  return value;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char] ?? char));
}

function formatAmount(amount: number | null | undefined, currency: string | null | undefined) {
  const cents = amount ?? 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: (currency || "usd").toUpperCase()
  }).format(cents / 100);
}

function shippingAddressText(session: Stripe.Checkout.Session) {
  const address = session.customer_details?.address ?? session.collected_information?.shipping_details?.address;
  if (!address) return "No shipping address available yet.";
  return [
    session.collected_information?.shipping_details?.name ?? session.customer_details?.name ?? "",
    address.line1,
    address.line2,
    [address.city, address.state, address.postal_code].filter(Boolean).join(", "),
    address.country
  ].filter(Boolean).join("\n");
}

function lineItemText(lineItems?: Stripe.ApiList<Stripe.LineItem>) {
  if (!lineItems?.data.length) return "Line items were not expanded in this webhook.";
  return lineItems.data.map((item) => {
    const amount = formatAmount(item.amount_total, item.currency);
    return `- ${item.description ?? item.price?.product ?? "Item"} x ${item.quantity ?? 1}: ${amount}`;
  }).join("\n");
}

export function buildOrderNotification(input: OrderNotificationInput) {
  const { session, lineItems } = input;
  const orderId = session.id;
  const customerEmail = session.customer_details?.email ?? session.customer_email ?? "No customer email";
  const total = formatAmount(session.amount_total, session.currency);
  const tax = formatAmount(session.total_details?.amount_tax, session.currency);
  const shipping = formatAmount(session.total_details?.amount_shipping, session.currency);
  const address = shippingAddressText(session);
  const items = lineItemText(lineItems);
  const subject = `[Paid order] ${orderId} ${total}`;
  const text = [
    `Stripe Checkout session: ${orderId}`,
    `Payment status: ${session.payment_status}`,
    `Customer: ${session.customer_details?.name ?? "Customer"} <${customerEmail}>`,
    `Total: ${total}`,
    `Tax: ${tax}`,
    `Shipping: ${shipping}`,
    "",
    "Items:",
    items,
    "",
    "Shipping address:",
    address
  ].join("\n");
  const html = `<h1>Paid order</h1>
    <p><strong>Stripe Checkout session:</strong> ${escapeHtml(orderId)}</p>
    <p><strong>Payment status:</strong> ${escapeHtml(session.payment_status)}</p>
    <p><strong>Customer:</strong> ${escapeHtml(session.customer_details?.name ?? "Customer")} &lt;${escapeHtml(customerEmail)}&gt;</p>
    <p><strong>Total:</strong> ${escapeHtml(total)}<br><strong>Tax:</strong> ${escapeHtml(tax)}<br><strong>Shipping:</strong> ${escapeHtml(shipping)}</p>
    <h2>Items</h2><pre>${escapeHtml(items)}</pre>
    <h2>Shipping address</h2><pre>${escapeHtml(address)}</pre>`;

  return { subject, text, html };
}

export async function deliverOrderNotification(input: OrderNotificationInput) {
  const sender = {
    name: requiredEnv("SUPPORT_FROM_NAME"),
    email: requiredEnv("SUPPORT_FROM_EMAIL")
  };
  const inbox = requiredEnv("SUPPORT_INBOX_EMAIL");
  const notification = buildOrderNotification(input);
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": requiredEnv("BREVO_API_KEY"),
      "content-type": "application/json"
    },
    body: JSON.stringify({
      sender,
      to: [{ email: inbox, name: "LEANGEL VONIX Orders" }],
      subject: notification.subject,
      textContent: notification.text,
      htmlContent: notification.html,
      tags: ["stripe-order-notification"]
    })
  });

  if (!response.ok) throw new Error(`Brevo order notification failed with status ${response.status}`);
  return response.json() as Promise<{ messageId?: string }>;
}
