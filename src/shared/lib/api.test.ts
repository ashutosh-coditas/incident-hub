import { describe, expect, it } from "vitest";
import { AppError } from "./errors";
import { parseUuid } from "./api";

describe("parseUuid", () => {
  it("accepts a UUID in any case", () => {
    const id = "3f2b8c1e-5d4a-4e6f-9a7b-1c2d3e4f5a6b";
    expect(parseUuid(id)).toBe(id);
    expect(parseUuid(id.toUpperCase())).toBe(id.toUpperCase());
  });

  it.each([
    "",
    "not-a-uuid",
    "1",
    "' OR 1=1 --",
    "../etc/passwd",
    "3f2b8c1e-5d4a-4e6f-9a7b-1c2d3e4f5a6b-extra",
  ])("treats %j as not found", (value) => {
    expect(() => parseUuid(value)).toThrow(AppError);
    try {
      parseUuid(value);
    } catch (error) {
      expect((error as AppError).status).toBe(404);
    }
  });
});
