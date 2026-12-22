import { describe, expect, it } from "vitest";
import { addMinutes, formatDuration, formatRelative, minutesBetween } from "./time";

const NOW = new Date("2026-12-22T10:00:00.000Z");

describe("minutesBetween", () => {
  it.each([
    [0, 0],
    [15, 15],
    [-30, -30],
  ])("returns %i minutes for an offset of %i", (offset, expected) => {
    expect(minutesBetween(NOW, addMinutes(NOW, offset))).toBe(expected);
  });
});

describe("formatRelative", () => {
  it.each([
    [0, "just now"],
    [-0.5, "just now"],
    [-12, "12 min ago"],
    [5, "in 5 min"],
    [-90, "1 h ago"],
    [-60 * 49, "2 d ago"],
  ])("formats an offset of %f minutes as %s", (offset, expected) => {
    expect(formatRelative(addMinutes(NOW, offset), NOW)).toBe(expected);
  });
});

describe("formatDuration", () => {
  it.each([
    [-5000, "0s"],
    [45_000, "45s"],
    [12 * 60_000, "12m"],
    [(2 * 60 + 14) * 60_000, "2h 14m"],
    [(3 * 24 + 4) * 3_600_000, "3d 4h"],
  ])("%s ms -> %s", (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });
});
