import { cache } from "react";
import { cookies } from "next/headers";
import { getEnv } from "@/shared/config/env";
import { db } from "@/shared/lib/db";
import { AppError } from "@/shared/lib/errors";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
} from "../domain/session-token";
import { can, type Action, type PermissionContext } from "../domain/permissions";
import type { PublicUser } from "./user.service";
import { toPublicUser } from "./user.service";

export async function setSessionCookie(userId: string): Promise<void> {
  const token = await signSessionToken(userId, getEnv().SESSION_SECRET);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** The signed-in, active user for this request, or null. */
export const getCurrentUser = cache(async (): Promise<PublicUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const userId = await verifySessionToken(token, getEnv().SESSION_SECRET);
  if (!userId) return null;

  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user || !user.active) return null;
  return toPublicUser(user);
});

/** Guard: require a signed-in user (401 otherwise). */
export async function requireUser(): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) throw new AppError("UNAUTHENTICATED", "Please sign in");
  return user;
}

/** Guard: require the user may perform `action` (403 otherwise). */
export function requireCan(user: PublicUser, action: Action, context?: PermissionContext): void {
  if (!can(user.role, action, context)) {
    throw new AppError("FORBIDDEN", "You do not have permission to do that");
  }
}
