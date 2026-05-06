import { pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";

const iterations = 310_000;
const keyLength = 32;
const digest = "sha256";

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  const hash = pbkdf2Sync(
    password,
    salt,
    iterations,
    keyLength,
    digest,
  ).toString("base64url");
  return `pbkdf2$${iterations}$${salt}$${hash}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [scheme, iterationsText, salt, hash] = storedHash.split("$");

  if (scheme !== "pbkdf2" || !iterationsText || !salt || !hash) {
    return false;
  }

  const derived = pbkdf2Sync(
    password,
    salt,
    Number(iterationsText),
    keyLength,
    digest,
  ).toString("base64url");

  return timingSafeEqual(Buffer.from(hash), Buffer.from(derived));
}
