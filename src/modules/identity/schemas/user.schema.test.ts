import { describe, expect, it } from "vitest";
import { createUserSchema, loginSchema, updateUserSchema } from "./user.schema";

describe("loginSchema", () => {
  it("normalizes the email", () => {
    const parsed = loginSchema.parse({ email: "  Admin@Example.COM ", password: "x" });
    expect(parsed.email).toBe("admin@example.com");
  });

  it.each([
    [{ email: "not-an-email", password: "x" }],
    [{ email: "a@b.co", password: "" }],
    [{ email: "a@b.co" }],
  ])("rejects %j", (input) => {
    expect(loginSchema.safeParse(input).success).toBe(false);
  });
});

describe("createUserSchema", () => {
  const valid = { name: "Ada", email: "ada@example.com", password: "longenough1" };

  it("defaults the role to member", () => {
    expect(createUserSchema.parse(valid).role).toBe("member");
  });

  it.each([
    [{ ...valid, name: "   " }],
    [{ ...valid, password: "short" }],
    [{ ...valid, password: "x".repeat(73) }],
    [{ ...valid, role: "root" }],
  ])("rejects %j", (input) => {
    expect(createUserSchema.safeParse(input).success).toBe(false);
  });
});

describe("updateUserSchema", () => {
  it("rejects an empty update", () => {
    expect(updateUserSchema.safeParse({}).success).toBe(false);
  });

  it("accepts a partial update", () => {
    expect(updateUserSchema.safeParse({ active: false }).success).toBe(true);
    expect(updateUserSchema.safeParse({ role: "viewer" }).success).toBe(true);
  });

  it("rejects an invalid role", () => {
    expect(updateUserSchema.safeParse({ role: "boss" }).success).toBe(false);
  });
});
