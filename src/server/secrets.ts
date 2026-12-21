// Passwords, session tokens and invitation codes. Only hashes are stored.
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";

const COST = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, COST, (error, key) => (error ? reject(error) : resolve(key))),
  );
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("base64url")}.${(await derive(password, salt)).toString("base64url")}`;
}

// Compared with when the account does not exist, so both answers take as long.
const NOBODY = `${Buffer.alloc(16).toString("base64url")}.${Buffer.alloc(32).toString("base64url")}`;

export async function checkPassword(password: string, stored: string | null | undefined) {
  const [salt, key] = (stored ?? NOBODY).split(".").map((part) => Buffer.from(part, "base64url"));
  return timingSafeEqual(await derive(password, salt), key) && Boolean(stored);
}

export const newToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

// No 0/O, 1/I/L: easy to read aloud. 31^10 possibilities.
const LETTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
export function newCode() {
  const pick = () => LETTERS[randomInt(LETTERS.length)];
  return `${Array.from({ length: 5 }, pick).join("")}-${Array.from({ length: 5 }, pick).join("")}`;
}
export const hashCode = (code: string) => hashToken(code.toUpperCase().replace(/[^A-Z0-9]/g, ""));

/** Picks the simulated sensor's random values for a new patient. */
export const newSeed = () => randomInt(1, 1_000_000);
