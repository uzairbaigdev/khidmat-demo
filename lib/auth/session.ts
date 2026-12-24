import "server-only";

import { SignJWT, jwtVerify } from "jose";
import type { UserRole } from "@/models/User";

export const SESSION_COOKIE_NAME = "khidmat_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

function getSessionKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set to a random value of at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export async function signSession(user: { id: string; role: UserRole; name: string }) {
  return new SignJWT({ role: user.role, name: user.name })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSessionKey());
}

export async function readSession(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSessionKey(), { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || typeof payload.name !== "string") return null;
    if (payload.role !== "donor" && payload.role !== "volunteer" && payload.role !== "family" && payload.role !== "admin") return null;
    return { id: payload.sub, name: payload.name, role: payload.role } as const;
  } catch {
    return null;
  }
}
