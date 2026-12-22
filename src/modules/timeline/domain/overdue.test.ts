import { describe, expect, it } from "vitest";
import { cadenceMinutes, computeNextDue, getUpdateState } from "./overdue";

const T0 = new Date("2026-12-22T10:00:00.000Z");

describe("cadence by severity", () => {
  it.each([
    [1, 15],
    [2, 30],
    [3, 60],
    [4, null],
    [9, null],
  ])("SEV%s -> %s", (severity, minutes) => {
    expect(cadenceMinutes(severity)).toBe(minutes);
  });

  it("computes the next due time from a reference time", () => {
    expect(computeNextDue(1, T0)?.toISOString()).toBe("2026-12-22T10:15:00.000Z");
    expect(computeNextDue(3, T0)?.toISOString()).toBe("2026-12-22T11:00:00.000Z");
    expect(computeNextDue(4, T0)).toBeNull();
  });
});

describe("getUpdateState", () => {
  const due = new Date("2026-12-22T10:15:00.000Z");

  it("has no state without a due time", () => {
    expect(getUpdateState(null, T0)).toBe("none");
  });

  it("flips to overdue exactly at the due time", () => {
    expect(getUpdateState(due, new Date(due.getTime() - 1000))).toBe("due_soon");
    expect(getUpdateState(due, due)).toBe("overdue");
    expect(getUpdateState(due, new Date(due.getTime() + 1000))).toBe("overdue");
  });

  it("is ok when more than five minutes remain, due_soon within five", () => {
    expect(getUpdateState(due, new Date(due.getTime() - 6 * 60_000))).toBe("ok");
    expect(getUpdateState(due, new Date(due.getTime() - 5 * 60_000))).toBe("due_soon");
  });
});
