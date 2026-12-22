import { describe, expect, it } from "vitest";
import { buildCounters, sortActive, sortRecentlyResolved } from "./dashboard";

// Same rule as the timeline module: overdue exactly at the due time.
const isOverdue = (due: Date | null, now: Date) => due !== null && now.getTime() >= due.getTime();

const inc = (id: string, severity: number, declaredAt: string, due: string | null = null) => ({
  id,
  severity,
  declaredAt,
  nextUpdateDueAt: due,
});

describe("sortActive", () => {
  it("puts SEV1 first, then the oldest incident first within a severity", () => {
    const sorted = sortActive([
      inc("a", 3, "2026-12-22T08:00:00Z"),
      inc("b", 1, "2026-12-22T10:00:00Z"),
      inc("c", 1, "2026-12-22T09:00:00Z"),
      inc("d", 2, "2026-12-22T07:00:00Z"),
    ]);
    expect(sorted.map((i) => i.id)).toEqual(["c", "b", "d", "a"]);
  });

  it("does not mutate its input", () => {
    const input = [inc("a", 2, "2026-12-22T08:00:00Z"), inc("b", 1, "2026-12-22T08:00:00Z")];
    sortActive(input);
    expect(input.map((i) => i.id)).toEqual(["a", "b"]);
  });
});

describe("sortRecentlyResolved", () => {
  it("orders by resolved time, newest first", () => {
    const sorted = sortRecentlyResolved([
      { id: "a", resolvedAt: "2026-12-22T08:00:00Z" },
      { id: "b", resolvedAt: "2026-12-22T10:00:00Z" },
      { id: "c", resolvedAt: null },
    ]);
    expect(sorted.map((i) => i.id)).toEqual(["b", "a", "c"]);
  });
});

describe("buildCounters", () => {
  const now = new Date("2026-12-22T12:00:00Z");

  it("matches the list it was built from", () => {
    const list = [
      inc("a", 1, "2026-12-22T08:00:00Z", "2026-12-22T11:00:00Z"), // overdue
      inc("b", 1, "2026-12-22T08:00:00Z", "2026-12-22T13:00:00Z"),
      inc("c", 3, "2026-12-22T08:00:00Z", "2026-12-22T12:00:00Z"), // overdue exactly at due time
      inc("d", 4, "2026-12-22T08:00:00Z", null), // no cadence, never overdue
    ];
    const counters = buildCounters(list, now, isOverdue);
    expect(counters.active).toBe(list.length);
    expect(counters.bySeverity).toEqual({ 1: 2, 2: 0, 3: 1, 4: 1 });
    expect(Object.values(counters.bySeverity).reduce((a, b) => a + b, 0)).toBe(counters.active);
    expect(counters.overdueUpdates).toBe(2);
  });

  it("handles an empty list", () => {
    expect(buildCounters([], now, isOverdue)).toEqual({
      active: 0,
      bySeverity: { 1: 0, 2: 0, 3: 0, 4: 0 },
      overdueUpdates: 0,
    });
  });
});
