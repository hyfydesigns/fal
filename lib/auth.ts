import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, hasDatabase } from "@/lib/db";

const COOKIE = "fal_admin";
const WEEK = 60 * 60 * 24 * 7;

export type Admin = { id: string; email: string; name: string };

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters");
  return new TextEncoder().encode(value);
}

export const adminConfigured = () => hasDatabase() && (process.env.SESSION_SECRET?.length ?? 0) >= 32;

export async function startSession(userId: string, sessionVersion: number) {
  const token = await new SignJWT({ v: sessionVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${WEEK}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: WEEK,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export const currentAdmin = cache(async (): Promise<Admin | null> => {
  if (!adminConfigured()) return null;
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  let id: string | undefined, version: unknown;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"] });
    id = payload.sub;
    version = payload.v;
  } catch {
    return null;
  }
  if (!id) return null;
  const [user] = await db()<(Admin & { session_version: number })[]>`
    SELECT id, email, name, session_version FROM admin_users WHERE id = ${id}`;
  return user && user.session_version === version ? { id: user.id, email: user.email, name: user.name } : null;
});

/** Call at the top of every admin page and admin action. */
export async function requireAdmin(): Promise<Admin> {
  return (await currentAdmin()) ?? redirect("/admin/login");
}
