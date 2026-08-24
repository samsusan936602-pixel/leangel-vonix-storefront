type TurnstileResponse = { success?: boolean };

export async function verifyTurnstile(
  token: string,
  remoteIp: string,
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp !== "unknown") body.set("remoteip", remoteIp);
  try {
    const response = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body
    });
    if (!response.ok) return false;
    const result = await response.json() as TurnstileResponse;
    return result.success === true;
  } catch {
    return false;
  }
}

export function getClientIp(headers: Headers): string {
  const cloudflareIp = headers.get("cf-connecting-ip")?.trim();
  if (cloudflareIp) return cloudflareIp;
  const forwardedIp = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedIp || "unknown";
}

export function createContactRateLimiter() {
  const attempts = new Map<string, number[]>();
  const windowMs = 10 * 60_000;
  const maxAttempts = 5;
  return {
    check(ip: string, now = Date.now()): boolean {
      const recent = (attempts.get(ip) ?? []).filter((time) => now - time < windowMs);
      if (recent.length >= maxAttempts) {
        attempts.set(ip, recent);
        return false;
      }
      recent.push(now);
      attempts.set(ip, recent);
      if (attempts.size > 10_000) attempts.delete(attempts.keys().next().value as string);
      return true;
    }
  };
}

export const contactRateLimiter = createContactRateLimiter();
