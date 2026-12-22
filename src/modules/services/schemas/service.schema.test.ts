import { describe, expect, it } from "vitest";
import { createServiceSchema, updateServiceSchema } from "./service.schema";

describe("createServiceSchema", () => {
  it("accepts a valid service and trims input", () => {
    const parsed = createServiceSchema.parse({ name: "  Billing  ", owningTeam: " Payments " });
    expect(parsed).toEqual({ name: "Billing", owningTeam: "Payments" });
  });

  it.each([
    [{ name: "", owningTeam: "Team" }],
    [{ name: "x".repeat(61), owningTeam: "Team" }],
    [{ name: "Billing", owningTeam: "" }],
  ])("rejects invalid input %#", (input) => {
    expect(createServiceSchema.safeParse(input).success).toBe(false);
  });
});

describe("updateServiceSchema", () => {
  it("requires at least one field", () => {
    expect(updateServiceSchema.safeParse({}).success).toBe(false);
    expect(updateServiceSchema.safeParse({ archived: true }).success).toBe(true);
  });
});
