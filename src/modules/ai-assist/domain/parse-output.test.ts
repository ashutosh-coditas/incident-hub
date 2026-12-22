import { describe, expect, it } from "vitest";
import { cleanText, mergeSections, parseSections } from "./parse-output";

const EMPTY_SECTIONS = {
  summary: "",
  impact: "",
  rootCause: "",
  wentWell: "",
  wentBadly: "",
  followUps: "",
};

const valid = {
  summary: "A short but valid summary.",
  impact: "Checkout was slow.",
  rootCause: "Not established in the timeline.",
  wentWell: "Fast detection.",
  wentBadly: "",
  followUps: "- add alert",
};

describe("parseSections", () => {
  it("parses plain JSON and JSON wrapped in prose or code fences", () => {
    expect(parseSections(JSON.stringify(valid))?.impact).toBe("Checkout was slow.");
    expect(
      parseSections("Here you go:\n```json\n" + JSON.stringify(valid) + "\n```")?.summary,
    ).toBe(valid.summary);
  });

  it.each([
    "",
    "not json",
    "{broken",
    '{"summary":"x"}',
    JSON.stringify({ ...valid, summary: "short" }),
  ])("rejects %j", (raw) => {
    expect(parseSections(raw)).toBeNull();
  });

  it("rejects non-string sections", () => {
    expect(parseSections(JSON.stringify({ ...valid, impact: 5 }))).toBeNull();
  });
});

describe("mergeSections", () => {
  it("fills empty AI sections from the deterministic draft", () => {
    const merged = mergeSections(valid, { ...EMPTY_SECTIONS, wentBadly: "base text" });
    expect(merged.wentBadly).toBe("base text");
    expect(merged.impact).toBe("Checkout was slow.");
  });
});

describe("cleanText", () => {
  it("strips fences, trims and caps", () => {
    expect(cleanText("```\nhello\n```")).toBe("hello");
    expect(cleanText("   ")).toBeNull();
    expect(cleanText("x".repeat(5000))?.length).toBe(2000);
  });
});
