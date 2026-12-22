import { db } from "@/shared/lib/db";
import { AppError } from "@/shared/lib/errors";
import { createRateLimiter } from "@/shared/lib/rate-limit";
import type { LoginInput } from "../schemas/user.schema";
import { getDummyHash, verifyPassword } from "./password";
import { toPublicUser, type PublicUser } from "./user.service";

// 10 attempts per 5 minutes per (ip + email).
const loginLimiter = createRateLimiter({ limit: 10, windowMs: 5 * 60 * 1000 });

const INVALID_CREDENTIALS = "Invalid email or password";

/** Verify credentials. Failures are deliberately indistinguishable (generic message). */
export async function login(input: LoginInput, clientKey: string): Promise<PublicUser> {
  const key = `${clientKey}:${input.email}`;
  if (!loginLimiter.allow(key)) {
    throw new AppError("RATE_LIMITED", "Too many attempts. Please try again in a few minutes.");
  }

  const user = await db.user.findUnique({ where: { email: input.email } });
  // Always run a hash comparison so timing does not reveal whether the email exists.
  const passwordOk = await verifyPassword(
    input.password,
    user?.passwordHash ?? (await getDummyHash()),
  );

  if (!user || !user.active || !passwordOk) {
    throw new AppError("UNAUTHENTICATED", INVALID_CREDENTIALS);
  }

  loginLimiter.reset(key);
  return toPublicUser(user);
}
