import { describe, expect, it } from "vitest";
import { SESSION_MAX_AGE_SECONDS, signSessionToken, verifySessionToken } from "./session-token";

const SECRET = "test-secret-that-is-long-enough";
const NOW = new Date("2026-12-22T10:00:00.000Z");

describe("session token", () => {
  it("round-trips the user id", async () => {
    const token = await signSessionToken("user-1", SECRET, NOW);
    expect(await verifySessionToken(token, SECRET, NOW)).toBe("user-1");
  });

  it("rejects a token signed with a different secret", async () => {
    const token = await signSessionToken("user-1", "another-secret-also-long-enough", NOW);
    expect(await verifySessionToken(token, SECRET, NOW)).toBeNull();
  });

  it("rejects a tampered token", async () => {
    const token = await signSessionToken("user-1", SECRET, NOW);
    const tampered = `${token.slice(0, -2)}xx`;
    expect(await verifySessionToken(tampered, SECRET, NOW)).toBeNull();
  });

  it("rejects an expired token and accepts one just before expiry", async () => {
    const token = await signSessionToken("user-1", SECRET, NOW);
    const justBefore = new Date(NOW.getTime() + (SESSION_MAX_AGE_SECONDS - 5) * 1000);
    const after = new Date(NOW.getTime() + (SESSION_MAX_AGE_SECONDS + 5) * 1000);
    expect(await verifySessionToken(token, SECRET, justBefore)).toBe("user-1");
    expect(await verifySessionToken(token, SECRET, after)).toBeNull();
  });

  it("rejects garbage", async () => {
    expect(await verifySessionToken("not-a-token", SECRET, NOW)).toBeNull();
    expect(await verifySessionToken("", SECRET, NOW)).toBeNull();
  });
});
