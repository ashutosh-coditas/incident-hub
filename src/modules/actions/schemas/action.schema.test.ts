import { describe, expect, it } from "vitest";
import { createActionSchema, updateActionSchema } from "./action.schema";

const OWNER = "5b0c2c1e-3d7a-4a53-9a7e-0d0f5d2f9a11";

describe("createActionSchema", () => {
  it("accepts title + owner and defaults the kind", () => {
    const parsed = createActionSchema.parse({ title: " Roll back deploy ", ownerId: OWNER });
    expect(parsed).toEqual({ title: "Roll back deploy", ownerId: OWNER, kind: "mitigation" });
  });

  it.each([
    [{ title: "Roll back", ownerId: "" }],
    [{ title: "Roll back" }],
    [{ title: "", ownerId: OWNER }],
    [{ title: "Roll back", ownerId: OWNER, dueAt: "tomorrow" }],
    [{ title: "Roll back", ownerId: OWNER, kind: "other" }],
  ])("rejects invalid input %#", (input) => {
    expect(createActionSchema.safeParse(input).success).toBe(false);
  });
});

describe("updateActionSchema", () => {
  it("needs at least one real field", () => {
    expect(updateActionSchema.safeParse({}).success).toBe(false);
    expect(updateActionSchema.safeParse({ version: 1 }).success).toBe(false);
    expect(updateActionSchema.safeParse({ status: "done", version: 1 }).success).toBe(true);
    expect(updateActionSchema.safeParse({ dueAt: null }).success).toBe(true);
  });
});
