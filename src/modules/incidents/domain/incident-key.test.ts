import { describe, expect, it } from "vitest";
import { formatIncidentKey, parseIncidentKey } from "./incident-key";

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
