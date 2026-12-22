import { describe, expect, it } from "vitest";
import {
  buildPostmortemDraft,
  isPostmortemAvailable,
  type BuilderInput,
} from "./postmortem-builder";

const base: BuilderInput = {
  key: "INC-007",
  title: "Checkout returns 500",
  severity: 2,
  services: ["Payments", "API Gateway"],
  declaredAt: new Date("2026-12-22T10:00:00Z"),
  resolvedAt: new Date("2026-12-22T12:14:00Z"),
  resolutionSummary: "Rolled back deploy 482",
  events: [
    { type: "incident_declared", payload: {} },
    { type: "severity_change", payload: { from: 2, to: 1 } },
    { type: "update", payload: { message: "a" } },
    { type: "update", payload: { message: "b" } },
    { type: "note", payload: { message: "c" } },
  ],
  followUps: [
    { title: "Add canary deploys", status: "open" },
    { title: "Fix alert threshold", status: "done" },
    { title: "Rewrite billing", status: "dropped" },
  ],
};

describe("buildPostmortemDraft", () => {
  const draft = buildPostmortemDraft(base);

  it("pre-fills summary with facts and the resolution", () => {
    expect(draft.summary).toContain("INC-007");
    expect(draft.summary).toContain("Payments, API Gateway");
    expect(draft.summary).toContain("resolved after 2h 14m");
    expect(draft.summary).toContain("Resolution: Rolled back deploy 482");
  });

  it("pre-fills impact incl. peak severity and update count", () => {
    expect(draft.impact).toContain("SEV2 (peaked at SEV1)");
    expect(draft.impact).toContain("Status updates sent: 2");
    expect(draft.impact).toContain("Time to resolve: 2h 14m");
  });

  it("lists follow-ups as a checklist without dropped items", () => {
    expect(draft.followUps).toBe("- [ ] Add canary deploys\n- [x] Fix alert threshold");
  });

  it("leaves human sections empty", () => {
    expect(draft.rootCause).toBe("");
    expect(draft.wentWell).toBe("");
    expect(draft.wentBadly).toBe("");
  });

  it("does not crash on a minimal incident", () => {
    const minimal = buildPostmortemDraft({
      ...base,
      services: [],
      resolvedAt: null,
      resolutionSummary: null,
      events: [],
      followUps: [],
    });
    expect(minimal.summary).toContain("not resolved yet");
    expect(minimal.summary).toContain("an unspecified service");
    expect(minimal.followUps).toBe("");
    expect(minimal.impact).toContain("SEV2");
  });
});

describe("isPostmortemAvailable", () => {
  it("is only available after resolve", () => {
    expect(isPostmortemAvailable("investigating")).toBe(false);
    expect(isPostmortemAvailable("monitoring")).toBe(false);
    expect(isPostmortemAvailable("resolved")).toBe(true);
    expect(isPostmortemAvailable("closed")).toBe(true);
  });
});
