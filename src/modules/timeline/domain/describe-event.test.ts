import { describe, expect, it } from "vitest";
import { describeEvent } from "./describe-event";

describe("describeEvent", () => {
  it("describes declarations and changes", () => {
    expect(
      describeEvent({
        type: "incident_declared",
        payload: { severity: 1, title: "Checkout down" },
      }),
    ).toEqual({
      label: "Declared",
      text: "SEV1: Checkout down",
    });
    expect(
      describeEvent({ type: "status_change", payload: { from: "investigating", to: "identified" } })
        .text,
    ).toBe("Investigating → Identified");
    expect(describeEvent({ type: "severity_change", payload: { from: 3, to: 1 } }).text).toBe(
      "SEV3 → SEV1",
    );
  });

  it("returns user text unchanged (the UI renders it as text, so HTML stays inert)", () => {
    const text = '<img src=x onerror="alert(1)">';
    expect(describeEvent({ type: "update", payload: { message: text } }).text).toBe(text);
  });

  it("describes closing with and without a postmortem", () => {
    expect(describeEvent({ type: "closed", payload: { postmortem: true } }).text).toBe(
      "Postmortem on file",
    );
    expect(
      describeEvent({ type: "closed", payload: { postmortem: false, skipReason: "Minor" } }).text,
    ).toBe("Postmortem skipped: Minor");
  });

  it("describes people changes", () => {
    expect(
      describeEvent({
        type: "role_change",
        payload: { action: "added", name: "Riley", role: "responder" },
      }).text,
    ).toBe("Riley added as responder");
    expect(
      describeEvent({
        type: "role_change",
        payload: { action: "handover", name: "Sam", addedToIncident: true },
      }).text,
    ).toBe("Sam is now commander (added to the incident)");
    expect(
      describeEvent({ type: "role_change", payload: { action: "left", name: "Riley" } }).text,
    ).toBe("Riley left");
  });

  it("is safe with unknown types and missing payload fields", () => {
    expect(describeEvent({ type: "mystery", payload: {} })).toEqual({ label: "mystery", text: "" });
  });
});
