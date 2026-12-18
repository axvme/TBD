import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

/** Password hashing for account auth only. Not related to E2EE/content encryption. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const derived = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;
  return `scrypt$${salt.toString("base64url")}$${derived.toString("base64url")}`;
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const parts = encoded.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const saltPart = parts[1];
  const hashPart = parts[2];
  if (!saltPart || !hashPart) return false;
  try {
    const expected = Buffer.from(hashPart, "base64url");
    const salt = Buffer.from(saltPart, "base64url");
    if (expected.length !== KEY_LENGTH) return false;
    const derived = (await scrypt(password, salt, KEY_LENGTH)) as Buffer;
    return timingSafeEqual(expected, derived);
  } catch {
    return false;
  }
}
