import { describe, expect, it } from "vitest";
import { withFallback } from "./with-fallback";

const fallback = () => "template";

describe("withFallback", () => {
  it("uses the fallback when no provider is configured", async () => {
    const result = await withFallback(null, fallback);
    expect(result).toEqual({
      value: "template",
      source: "fallback",
      note: "AI is not configured.",
    });
  });

  it("returns the AI result when it succeeds", async () => {
    const result = await withFallback(async () => "from ai", fallback);
    expect(result).toEqual({ value: "from ai", source: "ai", note: null });
  });

  it("falls back when the provider throws", async () => {
    const result = await withFallback(async () => {
      throw new Error("boom: sk-secret-key");
    }, fallback);
    expect(result.source).toBe("fallback");
    expect(result.value).toBe("template");
    expect(result.note).toBe("The AI is unavailable right now.");
    expect(result.note).not.toContain("sk-secret");
  });

  it("falls back when the result is empty", async () => {
    const result = await withFallback(async () => null, fallback);
    expect(result.source).toBe("fallback");
  });

  it("falls back and aborts when the provider is too slow", async () => {
    let aborted = false;
    const slow = (signal: AbortSignal) =>
      new Promise<string>((resolve) => {
        signal.addEventListener("abort", () => (aborted = true));
        setTimeout(() => resolve("too late"), 200);
      });
    const result = await withFallback(slow, fallback, 20);
    expect(result).toEqual({
      value: "template",
      source: "fallback",
      note: "The AI took too long.",
    });
    expect(aborted).toBe(true);
  });
});
