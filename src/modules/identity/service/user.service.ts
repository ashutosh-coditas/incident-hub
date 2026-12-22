import type { User } from "@/generated/prisma/client";
import { db } from "@/shared/lib/db";
import { AppError } from "@/shared/lib/errors";
import type { AccountRole } from "../domain/permissions";
import type { CreateUserInput, UpdateUserInput } from "../schemas/user.schema";
import { hashPassword } from "./password";

/** User as exposed by APIs: never includes the password hash. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
  active: boolean;
  createdAt: string;
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    active: user.active,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function listUsers(): Promise<PublicUser[]> {
  const users = await db.user.findMany({ orderBy: [{ role: "asc" }, { name: "asc" }] });
  return users.map(toPublicUser);
}

export interface DirectoryEntry {
  id: string;
  name: string;
  role: AccountRole;
}

/** Active people (no emails) for pickers: owners, participants, handover. */
export async function listDirectory(): Promise<DirectoryEntry[]> {
  const users = await db.user.findMany({
    where: { active: true },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });
  return users;
}

export async function createUser(input: CreateUserInput): Promise<PublicUser> {
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError("CONFLICT", "A user with this email already exists", {
      email: "Email already in use",
    });
  }
  const user = await db.user.create({
    data: {
      name: input.name,
      email: input.email,
      role: input.role,
      passwordHash: await hashPassword(input.password),
    },
  });
  return toPublicUser(user);
}

export async function updateUser(
  actor: PublicUser,
  userId: string,
  input: UpdateUserInput,
): Promise<PublicUser> {
  const target = await db.user.findUnique({ where: { id: userId } });
  if (!target) throw new AppError("NOT_FOUND", "User not found");

  // Guard rails: an admin cannot lock themselves out.
  if (actor.id === userId) {
    if (input.active === false) {
      throw new AppError("CONFLICT", "You cannot deactivate your own account");
    }
    if (input.role && input.role !== "admin") {
      throw new AppError("CONFLICT", "You cannot remove your own admin role");
    }
  }

  const user = await db.user.update({
    where: { id: userId },
    data: {
      name: input.name,
      role: input.role,
      active: input.active,
      passwordHash: input.password ? await hashPassword(input.password) : undefined,
    },
  });
  return toPublicUser(user);
}
