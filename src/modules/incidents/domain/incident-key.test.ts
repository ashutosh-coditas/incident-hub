import { describe, expect, it } from "vitest";
import { formatIncidentKey, parseIncidentKey, parseKeyQuery } from "./incident-key";

describe("incident key", () => {
  it("pads to three digits and grows beyond", () => {
    expect(formatIncidentKey(7)).toBe("INC-007");
    expect(formatIncidentKey(123)).toBe("INC-123");
    expect(formatIncidentKey(1234)).toBe("INC-1234");
  });

  it("round-trips and is case-insensitive", () => {
    expect(parseIncidentKey("INC-007")).toBe(7);
    expect(parseIncidentKey("inc-42")).toBe(42);
  });

  it.each(["", "INC-", "INC-0", "INC-abc", "7", "INC-1-2", "XYZ-001"])("rejects %j", (value) => {
    expect(parseIncidentKey(value)).toBeNull();
  });
});

describe("parseKeyQuery", () => {
  it.each([
    ["INC-007", 7],
    ["inc7", 7],
    ["007", 7],
    ["42", 42],
    [" 3 ", 3],
  ])("reads %j as %i", (value, expected) => {
    expect(parseKeyQuery(value)).toBe(expected);
  });

  it.each(["", "0", "checkout", "' OR 1=1 --", "<script>", "INC-1-2"])("ignores %j", (value) => {
    expect(parseKeyQuery(value)).toBeNull();
  });
});
