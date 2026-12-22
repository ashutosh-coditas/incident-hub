import { describe, expect, it } from "vitest";
import { escapeHtml, renderPostmortemMarkdown, type ExportInput } from "./markdown-export";

const input: ExportInput = {
  key: "INC-007",
  title: "Checkout returns 500",
  severity: 2,
  status: "closed",
  services: ["Payments"],
  declaredAt: "2026-12-22T10:00:00.000Z",
  resolvedAt: "2026-12-22T12:14:00.000Z",
  sections: {
    summary: "Checkout failed.",
    impact: "- 40% of orders",
    rootCause: "Bad config",
    wentWell: "Fast rollback",
    wentBadly: "",
    followUps: "- [ ] Add canary",
  },
  events: [
    {
      time: "2026-12-22T10:00:00.000Z",
      label: "Declared",
      actor: "Casey",
      text: "SEV2: Checkout returns 500",
    },
    {
      time: "2026-12-22T10:20:00.000Z",
      label: "Update",
      actor: "Casey",
      text: "Line one\nline | two",
    },
  ],
};

describe("renderPostmortemMarkdown", () => {
  const md = renderPostmortemMarkdown(input);

  it("contains every section heading and its content", () => {
    for (const heading of [
      "Summary",
      "Impact",
      "Root cause",
      "What went well",
      "What went badly",
      "Follow-ups",
      "Timeline",
    ]) {
      expect(md).toContain(`## ${heading}`);
    }
    expect(md).toContain("Checkout failed.");
    expect(md).toContain("Bad config");
    expect(md).toContain("- [ ] Add canary");
  });

  it("marks empty sections instead of dropping them", () => {
    expect(md).toContain("## What went badly\n\n_Not filled in._");
  });

  it("includes the timeline as a table, keeping multi-line text on one row", () => {
    expect(md).toContain("| 2026-12-22 10:20:00 | Update | Casey | Line one line \\| two |");
  });

  it("neutralises raw HTML from user text", () => {
    const hostile = renderPostmortemMarkdown({
      ...input,
      title: "<script>alert(1)</script>",
      sections: { ...input.sections, summary: '<img src=x onerror="alert(1)">' },
    });
    expect(hostile).not.toContain("<script>");
    expect(hostile).not.toContain("<img");
    expect(hostile).toContain("&lt;img");
  });

  it("escapes ampersands and angle brackets", () => {
    expect(escapeHtml("a & <b>")).toBe("a &amp; &lt;b>");
  });

  it("handles an empty timeline", () => {
    expect(renderPostmortemMarkdown({ ...input, events: [] })).toContain("_No events recorded._");
  });
});
