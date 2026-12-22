import { describe, expect, it } from "vitest";
import {
  checkClose,
  checkReopen,
  checkResolve,
  checkStatusChange,
  isActiveStatus,
} from "./incident-state-machine";

describe("checkStatusChange", () => {
  it.each([
    ["investigating", "identified"],
    ["investigating", "monitoring"], // skip forward
    ["identified", "monitoring"],
    ["identified", "investigating"], // back one
    ["monitoring", "identified"],
  ] as const)("allows %s -> %s", (from, to) => {
    expect(checkStatusChange(from, to).ok).toBe(true);
  });

  it.each([
    ["monitoring", "investigating"], // back two
    ["investigating", "investigating"], // same
    ["investigating", "resolved"], // must use resolve
    ["monitoring", "closed"], // must use close
    ["resolved", "monitoring"], // must reopen
    ["closed", "investigating"], // must reopen
  ] as const)("blocks %s -> %s", (from, to) => {
    expect(checkStatusChange(from, to).ok).toBe(false);
  });
});

describe("checkResolve", () => {
  it("requires an active incident and a summary", () => {
    expect(checkResolve("monitoring", "Rolled back the deploy").ok).toBe(true);
    expect(checkResolve("monitoring", "   ").ok).toBe(false);
    expect(checkResolve("resolved", "again").ok).toBe(false);
    expect(checkResolve("closed", "again").ok).toBe(false);
  });
});

describe("checkClose", () => {
  it("needs a resolved incident plus a postmortem or a skip reason", () => {
    expect(checkClose("resolved", { hasPostmortem: true }).ok).toBe(true);
    expect(
      checkClose("resolved", { hasPostmortem: false, skipReason: "Minor, no learnings" }).ok,
    ).toBe(true);
    expect(checkClose("resolved", { hasPostmortem: false }).ok).toBe(false);
    expect(checkClose("resolved", { hasPostmortem: false, skipReason: "  " }).ok).toBe(false);
    expect(checkClose("monitoring", { hasPostmortem: true }).ok).toBe(false);
    expect(checkClose("closed", { hasPostmortem: true }).ok).toBe(false);
  });
});

describe("checkReopen", () => {
  it("maps the status to the permission that is required", () => {
    expect(checkReopen("resolved")).toEqual({ ok: true, action: "incident.reopenResolved" });
    expect(checkReopen("closed")).toEqual({ ok: true, action: "incident.reopenClosed" });
    expect(checkReopen("investigating").ok).toBe(false);
  });
});

describe("isActiveStatus", () => {
  it("is true only for the three working statuses", () => {
    expect(isActiveStatus("identified")).toBe(true);
    expect(isActiveStatus("resolved")).toBe(false);
  });
});
