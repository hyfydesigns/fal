import "server-only";
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCb) as (password: string, salt: Buffer, length: number) => Promise<Buffer>;

export const MIN_PASSWORD = 12;

// "salt:hash" in hex. scripts/create-admin.mjs writes the same format.
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await scrypt(password, salt, 64)).toString("hex")}`;
}

const DUMMY = `${"00".repeat(16)}:${"00".repeat(64)}`;

/** Takes the same time whether or not the account exists. */
export async function verifyPassword(password: string, stored: string | undefined) {
  const [salt, hash] = (stored ?? DUMMY).split(":");
  const actual = await scrypt(password, Buffer.from(salt, "hex"), 64);
  return timingSafeEqual(actual, Buffer.from(hash, "hex")) && !!stored;
}
