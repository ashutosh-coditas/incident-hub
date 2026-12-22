import { describe, expect, it } from "vitest";
import { detectSecrets } from "./secrets";

describe("detectSecrets", () => {
  it("returns nothing for ordinary text", () => {
    expect(detectSecrets("Checkout latency is up, rolling back deploy 482")).toEqual([]);
  });

  it.each([
    ["password=hunter2hunter2", "a password or secret value"],
    ["API_KEY: sk_live_abcdef123456", "a password or secret value"],
    ["AKIAABCDEFGHIJKLMNOP", "an AWS access key"],
    ["-----BEGIN RSA PRIVATE KEY-----", "a private key"],
    ["Authorization: Bearer abcdefghijklmnopqrstuvwxyz", "a bearer token"],
    ["postgres://admin:s3cretpass@db.internal/app", "a connection string with credentials"],
  ])("flags %s", (text, label) => {
    expect(detectSecrets(text)).toContain(label);
  });
});
