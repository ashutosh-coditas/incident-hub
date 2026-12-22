import bcrypt from "bcryptjs";

const DEFAULT_COST = 10;

export function hashPassword(plain: string, cost: number = DEFAULT_COST): Promise<string> {
  return bcrypt.hash(plain, cost);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

let dummyHash: Promise<string> | undefined;

/**
 * A real hash (computed once) used to keep login timing similar when the email is unknown,
 * so response time does not reveal which emails exist.
 */
export function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword("not-a-real-password");
  return dummyHash;
}
