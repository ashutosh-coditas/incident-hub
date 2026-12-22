import { describe, expect, it } from "vitest";
import { savePostmortemSchema } from "./postmortem.schema";

const valid = {
  summary: "Checkout failed after a bad deploy.",
  impact: "",
  rootCause: "",
  wentWell: "",
  wentBadly: "",
  followUps: "",
};

describe("savePostmortemSchema", () => {
  it("accepts a summary with empty optional sections", () => {
    expect(savePostmortemSchema.safeParse(valid).success).toBe(true);
  });

  it("requires a real summary and caps section size", () => {
    expect(savePostmortemSchema.safeParse({ ...valid, summary: "short" }).success).toBe(false);
    expect(savePostmortemSchema.safeParse({ ...valid, rootCause: "x".repeat(8001) }).success).toBe(
      false,
    );
    expect(savePostmortemSchema.safeParse({ ...valid, impact: undefined }).success).toBe(false);
  });
});
