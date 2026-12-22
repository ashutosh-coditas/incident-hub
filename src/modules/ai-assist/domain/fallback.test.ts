import { describe, expect, it } from "vitest";
import { fallbackSummary } from "./fallback";
import type { TimelineFacts } from "./types";

const base: TimelineFacts = {
  key: "INC-002",
  title: "Slow search",
  severity: 3,
  status: "monitoring",
  services: ["Search"],
  declaredAt: "2026-12-22T09:00:00.000Z",
  resolvedAt: null,
  resolutionSummary: null,
  entries: [],
};

describe("fallbackSummary", () => {
  it("is deterministic and useful with an empty timeline", () => {
    const text = fallbackSummary(base);
    expect(fallbackSummary(base)).toBe(text);
    expect(text).toContain("INC-002: Slow search.");
    expect(text).toContain("minor impact on Search");
    expect(text).toContain("monitoring it");
    expect(text).toContain("No status update has been posted yet.");
  });

  it("quotes the latest update and the resolution time", () => {
    const text = fallbackSummary({
      ...base,
      status: "resolved",
      resolvedAt: "2026-12-22T10:30:00.000Z",
      entries: [
        { at: "x", label: "Update", text: "Investigating" },
        { at: "y", label: "Note", text: "internal note" },
        { at: "z", label: "Update", text: "Fix deployed" },
      ],
    });
    expect(text).toContain("Latest update: Fix deployed");
    expect(text).not.toContain("internal note");
    expect(text).toContain("resolved after 1h 30m");
  });

  it("handles missing services and unknown severity", () => {
    const text = fallbackSummary({ ...base, services: [], severity: 9 });
    expect(text).toContain("unknown impact on one or more services");
  });
});
