import { describe, expect, it } from "vitest";
import { checkActionStatusChange, checkDueDate, isActionOverdue } from "./action-status";

describe("checkActionStatusChange", () => {
  it.each([
    ["open", "in_progress"],
    ["in_progress", "done"],
    ["open", "done"],
    ["in_progress", "open"],
    ["done", "open"],
    ["dropped", "open"],
  ] as const)("allows %s -> %s", (from, to) => {
    expect(checkActionStatusChange(from, to).ok).toBe(true);
  });

  it.each([
    ["open", "open"],
    ["done", "in_progress"],
    ["done", "dropped"],
    ["dropped", "done"],
  ] as const)("blocks %s -> %s", (from, to) => {
    expect(checkActionStatusChange(from, to).ok).toBe(false);
  });

  it("requires a reason to drop", () => {
    expect(checkActionStatusChange("open", "dropped").ok).toBe(false);
    expect(checkActionStatusChange("open", "dropped", "   ").ok).toBe(false);
    expect(checkActionStatusChange("in_progress", "dropped", "Superseded by INC-004").ok).toBe(
      true,
    );
  });
});

describe("isActionOverdue", () => {
  const now = new Date("2026-12-22T12:00:00Z");
  const past = new Date("2026-12-22T11:00:00Z");
  const future = new Date("2026-12-22T13:00:00Z");

  it("is overdue only when unfinished and past due", () => {
    expect(isActionOverdue(past, "open", now)).toBe(true);
    expect(isActionOverdue(past, "in_progress", now)).toBe(true);
    expect(isActionOverdue(past, "done", now)).toBe(false);
    expect(isActionOverdue(past, "dropped", now)).toBe(false);
    expect(isActionOverdue(future, "open", now)).toBe(false);
    expect(isActionOverdue(null, "open", now)).toBe(false);
  });
});

describe("checkDueDate", () => {
  const now = new Date("2026-12-22T12:00:00Z");
  it("rejects the past, accepts now/future/none", () => {
    expect(checkDueDate(new Date("2026-12-22T11:59:00Z"), now).ok).toBe(false);
    expect(checkDueDate(now, now).ok).toBe(true);
    expect(checkDueDate(new Date("2026-12-25T00:00:00Z"), now).ok).toBe(true);
    expect(checkDueDate(null, now).ok).toBe(true);
  });
});
