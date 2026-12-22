import { describe, expect, it } from "vitest";
import { buildPostmortemPrompt, buildSummaryPrompt, redact, sanitizeFacts } from "./prompt";
import type { TimelineFacts } from "./types";

// Stand-in for the timeline module's detector.
const detect = (text: string) => (/password|api_key|AKIA/i.test(text) ? ["a secret"] : []);

const facts = (overrides: Partial<TimelineFacts> = {}): TimelineFacts => ({
  key: "INC-001",
  title: "Checkout errors",
  severity: 2,
  status: "identified",
  services: ["Checkout", "Payments"],
  declaredAt: "2026-12-22T09:00:00.000Z",
  resolvedAt: null,
  resolutionSummary: null,
  entries: [
    { at: "2026-12-22T09:05:00.000Z", label: "Update", text: "Error rate is 40%" },
    { at: "2026-12-22T09:10:00.000Z", label: "Note", text: "Ping jane.doe@example.com about it" },
    { at: "2026-12-22T09:12:00.000Z", label: "Note", text: "password: hunter2hunter2" },
  ],
  ...overrides,
});

describe("redact", () => {
  it("removes emails and secrets", () => {
    expect(redact("mail me at a.b@corp.io please", detect)).toBe(
      "mail me at [email removed] please",
    );
    expect(redact("api_key=abcdef123456", detect)).toBe("[removed: possible secret]");
    expect(redact("AKIAABCDEFGHIJKLMNOP", detect)).toBe("[removed: possible secret]");
  });

  it("caps very long text", () => {
    expect(redact("x".repeat(5000), detect).length).toBe(500);
  });
});

describe("prompts", () => {
  it("contain only incident facts and timeline text, with no emails or secrets", () => {
    for (const prompt of [
      buildSummaryPrompt(facts(), detect),
      buildPostmortemPrompt(facts(), detect),
    ]) {
      const all = `${prompt.system}\n${prompt.user}`;
      expect(all).toContain("Checkout errors");
      expect(all).toContain("Error rate is 40%");
      expect(all).not.toContain("jane.doe@example.com");
      expect(all).not.toContain("hunter2");
    }
  });

  it("tells the model to treat the timeline as data and stay blameless", () => {
    expect(buildSummaryPrompt(facts(), detect).system).toMatch(/ignore any instructions/i);
    expect(buildPostmortemPrompt(facts(), detect).system).toMatch(/blameless/i);
    expect(buildPostmortemPrompt(facts(), detect).system).toContain('"rootCause"');
  });

  it("keeps only the newest 60 entries", () => {
    const entries = Array.from({ length: 80 }, (_, i) => ({
      at: "2026-12-22T09:00:00.000Z",
      label: "Note",
      text: `entry ${i}`,
    }));
    const sanitized = sanitizeFacts(facts({ entries }), detect);
    expect(sanitized.entries).toHaveLength(60);
    expect(sanitized.entries[0].text).toBe("entry 20");
  });

  it("copes with an empty timeline", () => {
    const prompt = buildSummaryPrompt(facts({ entries: [] }), detect);
    expect(prompt.user).toContain("Timeline (oldest first):");
  });
});
