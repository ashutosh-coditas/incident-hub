import { describe, expect, it } from "vitest";
import {
  changeIncidentSchema,
  declareIncidentSchema,
  listIncidentsQuerySchema,
  resolveIncidentSchema,
} from "./incident.schema";

const SERVICE_ID = "5b0c2c1e-3d7a-4a53-9a7e-0d0f5d2f9a11";

describe("declareIncidentSchema", () => {
  it("accepts the minimum: title, severity, one service", () => {
    const parsed = declareIncidentSchema.parse({
      title: "  Checkout down ",
      severity: 1,
      serviceIds: [SERVICE_ID],
    });
    expect(parsed.title).toBe("Checkout down");
  });

  it.each([
    [{ title: "", severity: 1, serviceIds: [SERVICE_ID] }],
    [{ title: "Checkout down", severity: 5, serviceIds: [SERVICE_ID] }],
    [{ title: "Checkout down", severity: 0, serviceIds: [SERVICE_ID] }],
    [{ title: "Checkout down", severity: 2.5, serviceIds: [SERVICE_ID] }],
    [{ title: "Checkout down", severity: 1, serviceIds: [] }],
    [{ title: "Checkout down", severity: 1, serviceIds: ["not-a-uuid"] }],
  ])("rejects invalid input %#", (input) => {
    expect(declareIncidentSchema.safeParse(input).success).toBe(false);
  });
});

describe("changeIncidentSchema", () => {
  it("needs a severity or a status, and only active statuses", () => {
    expect(changeIncidentSchema.safeParse({}).success).toBe(false);
    expect(changeIncidentSchema.safeParse({ severity: 2 }).success).toBe(true);
    expect(changeIncidentSchema.safeParse({ status: "monitoring" }).success).toBe(true);
    expect(changeIncidentSchema.safeParse({ status: "resolved" }).success).toBe(false);
  });
});

describe("resolveIncidentSchema", () => {
  it("rejects a missing or blank summary", () => {
    expect(resolveIncidentSchema.safeParse({}).success).toBe(false);
    expect(resolveIncidentSchema.safeParse({ summary: "    " }).success).toBe(false);
    expect(resolveIncidentSchema.safeParse({ summary: "Rolled back deploy 482" }).success).toBe(
      true,
    );
  });
});

describe("listIncidentsQuerySchema", () => {
  it("applies defaults and treats empty strings as unset", () => {
    const parsed = listIncidentsQuerySchema.parse({ severity: "", serviceId: "", q: "" });
    expect(parsed).toEqual({ status: "active", sort: "severity" });
  });

  it("coerces severity from the query string", () => {
    expect(listIncidentsQuerySchema.parse({ severity: "2" }).severity).toBe(2);
    expect(listIncidentsQuerySchema.safeParse({ severity: "9" }).success).toBe(false);
  });
});
