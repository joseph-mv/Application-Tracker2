import { jwtVerify, SignJWT } from "jose";

import { env } from "@/lib/env";

const JWT_ALG = "HS256";
const JWT_EXPIRY = "7d";
const encodedSecret = new TextEncoder().encode(env.JWT_SECRET);

export const SESSION_COOKIE_NAME = "session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export interface SessionPayload {
  userId: number;
  email: string;
}

function isSessionPayload(payload: unknown): payload is SessionPayload {
  return (
    typeof payload === "object" &&
    payload !== null &&
    typeof (payload as Record<string, unknown>).userId === "number" &&
    typeof (payload as Record<string, unknown>).email === "string"
  );
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: JWT_ALG })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRY)
    .sign(encodedSecret);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, encodedSecret, { algorithms: [JWT_ALG] });

    if (!isSessionPayload(payload)) {
      return null;
    }

    return { userId: payload.userId, email: payload.email };
  } catch {
    return null;
  }
}
