import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "souhayel_admin_session";
export const ADMIN_SESSION_DURATION_SECONDS = 8 * 60 * 60;

function getSessionSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must contain at least 32 characters.");
  }
  return secret;
}

export function createAdminSessionToken(expiresAt: number): string {
  const payload = String(expiresAt);
  const signature = createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function isValidAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [expiresAt, signature, ...rest] = token.split(".");
  if (!expiresAt || !signature || rest.length > 0) return false;

  const expiresAtNumber = Number(expiresAt);
  if (!Number.isSafeInteger(expiresAtNumber) || expiresAtNumber <= Date.now()) {
    return false;
  }

  const expected = createHmac("sha256", getSessionSecret())
    .update(expiresAt)
    .digest();
  let actual: Buffer;
  try {
    actual = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function isMatchingAdminPassword(provided: string): boolean {
  const configured = process.env.ADMIN_PASSWORD;
  if (!configured) return false;

  const providedDigest = createHmac("sha256", getSessionSecret())
    .update(provided)
    .digest();
  const configuredDigest = createHmac("sha256", getSessionSecret())
    .update(configured)
    .digest();
  return timingSafeEqual(providedDigest, configuredDigest);
}
