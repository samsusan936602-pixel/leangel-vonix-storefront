export const contactTopics = [
  "order",
  "returns",
  "warranty",
  "privacy",
  "accessibility",
  "other"
] as const;

export type ContactTopic = (typeof contactTopics)[number];

export type ContactRequest = {
  name: string;
  email: string;
  topic: ContactTopic;
  orderNumber: string;
  message: string;
  turnstileToken: string;
  website: string;
  startedAt: number;
};

export type ValidContactRequest = Omit<ContactRequest, "website" | "startedAt">;

export type ValidationResult =
  | { ok: true; data: ValidContactRequest }
  | { ok: false; fieldErrors: Record<string, string> };

const orderTopics: readonly ContactTopic[] = ["order", "returns", "warranty"];
const controlCharacters = /[\u0000-\u001f\u007f-\u009f]/g;
const basicEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeSingleLine(value: unknown): string {
  return typeof value === "string" ? value.replace(controlCharacters, "").trim() : "";
}

function normalizeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateContactRequest(input: unknown, now = Date.now()): ValidationResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, fieldErrors: { form: "Invalid contact request." } };
  }

  const values = input as Record<string, unknown>;
  const name = normalizeSingleLine(values.name);
  const email = normalizeSingleLine(values.email);
  const topic = normalizeSingleLine(values.topic);
  const orderNumber = normalizeSingleLine(values.orderNumber);
  const message = normalizeText(values.message);
  const turnstileToken = normalizeText(values.turnstileToken);
  const website = normalizeText(values.website);
  const startedAt = values.startedAt;
  const fieldErrors: Record<string, string> = {};

  if (typeof values.name !== "string" || name.length < 2 || name.length > 100) {
    fieldErrors.name = "Name must be between 2 and 100 characters.";
  }

  if (
    typeof values.email !== "string" ||
    email.length === 0 ||
    email.length > 254 ||
    !basicEmail.test(email)
  ) {
    fieldErrors.email = "Enter a valid email address.";
  }

  if (typeof values.topic !== "string" || !contactTopics.includes(topic as ContactTopic)) {
    fieldErrors.topic = "Select a valid contact topic.";
  }

  if (values.orderNumber !== undefined && typeof values.orderNumber !== "string") {
    fieldErrors.orderNumber = "Enter a valid order number.";
  } else if (orderTopics.includes(topic as ContactTopic) && orderNumber.length === 0) {
    fieldErrors.orderNumber = "Order number is required for this topic.";
  } else if (orderNumber.length > 0 && (orderNumber.length < 3 || orderNumber.length > 64)) {
    fieldErrors.orderNumber = "Order number must be between 3 and 64 characters.";
  }

  if (typeof values.message !== "string" || message.length < 10 || message.length > 5_000) {
    fieldErrors.message = "Message must be between 10 and 5000 characters.";
  }

  if (
    typeof values.turnstileToken !== "string" ||
    turnstileToken.length < 1 ||
    turnstileToken.length > 2_048
  ) {
    fieldErrors.turnstileToken = "Turnstile verification is required.";
  }

  if (typeof values.website !== "string" || website.length > 0) {
    fieldErrors.website = "Invalid contact request.";
  }

  if (
    typeof startedAt !== "number" ||
    !Number.isFinite(startedAt) ||
    !Number.isFinite(now) ||
    now - startedAt < 2_000
  ) {
    fieldErrors.startedAt = "Please wait before submitting the form.";
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      topic: topic as ContactTopic,
      orderNumber,
      message,
      turnstileToken
    }
  };
}
