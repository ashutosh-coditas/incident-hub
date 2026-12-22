import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "ih_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

const encoder = new TextEncoder();

/** Sign a session token for `userId` (HS256). `now` is injectable for tests. */
export async function signSessionToken(
  userId: string,
  secret: string,
  now: Date = new Date(),
): Promise<string> {
  const issued = Math.floor(now.getTime() / 1000);
  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt(issued)
    .setExpirationTime(issued + SESSION_MAX_AGE_SECONDS)
    .sign(encoder.encode(secret));
}

/** Returns the user id when the token is valid and unexpired, otherwise null. */
export async function verifySessionToken(
  token: string,
  secret: string,
  now: Date = new Date(),
): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, encoder.encode(secret), {
      algorithms: ["HS256"],
      currentDate: now,
    });
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
