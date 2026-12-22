import { describe, expect, it } from "vitest";
import { STATUSES } from "@/shared/config/design-tokens";
import { describeImpact, describeStatus } from "./plain-language";

describe("plain language", () => {
  it("has wording for every status and avoids engineering jargon", () => {
    for (const status of Object.keys(STATUSES) as (keyof typeof STATUSES)[]) {
      const { headline, detail } = describeStatus(status);
      expect(headline.length).toBeGreaterThan(0);
      expect(`${headline} ${detail}`).not.toMatch(/sev\d|postmortem|rollback|commander/i);
    }
  });

  it("describes every severity and falls back gracefully", () => {
    for (const severity of [1, 2, 3, 4]) expect(describeImpact(severity)).toMatch(/impact/i);
    expect(describeImpact(9)).toBe("Impact is being assessed");
  });
});
