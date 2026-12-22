import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("password hashing", () => {
  it("verifies the right password and rejects the wrong one", async () => {
    const hash = await hashPassword("correct horse", 4);
    expect(hash).not.toContain("correct horse");
    expect(await verifyPassword("correct horse", hash)).toBe(true);
    expect(await verifyPassword("wrong horse", hash)).toBe(false);
  });

  it("produces different hashes for the same password (salted)", async () => {
    const [a, b] = await Promise.all([hashPassword("same", 4), hashPassword("same", 4)]);
    expect(a).not.toBe(b);
  });
});
