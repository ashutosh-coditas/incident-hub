import { describe, expect, it } from "vitest";
import {
  applyHandover,
  checkAdd,
  checkHandover,
  checkRemove,
  checkSelfJoin,
  commanderOf,
  type ActiveParticipant,
} from "./commander-rules";

const start: ActiveParticipant[] = [
  { userId: "a", role: "commander" },
  { userId: "b", role: "responder" },
  { userId: "c", role: "comms" },
];

const commanders = (list: ActiveParticipant[]) => list.filter((p) => p.role === "commander");

describe("applyHandover", () => {
  it("swaps roles for a participant: old commander becomes responder", () => {
    const next = applyHandover(start, "b");
    expect(commanderOf(next)?.userId).toBe("b");
    expect(next.find((p) => p.userId === "a")?.role).toBe("responder");
    expect(next).toHaveLength(3);
  });

  it("auto-adds a non-participant as commander", () => {
    const next = applyHandover(start, "z");
    expect(commanderOf(next)?.userId).toBe("z");
    expect(next).toHaveLength(4);
  });

  it("works when there is no commander", () => {
    const next = applyHandover([{ userId: "b", role: "responder" }], "b");
    expect(next).toEqual([{ userId: "b", role: "commander" }]);
  });

  it("always leaves exactly one commander after any handover sequence", () => {
    let state = start;
    const sequence = ["b", "c", "z", "a", "z", "b", "y", "a"];
    for (const target of sequence) {
      if (!checkHandover(state, target).ok) continue;
      state = applyHandover(state, target);
      expect(commanders(state)).toHaveLength(1);
      expect(commanderOf(state)?.userId).toBe(target);
      expect(new Set(state.map((p) => p.userId)).size).toBe(state.length); // no duplicates
    }
  });
});

describe("checks", () => {
  it("blocks handover to the current commander", () => {
    expect(checkHandover(start, "a").ok).toBe(false);
    expect(checkHandover(start, "b").ok).toBe(true);
  });

  it("blocks removing the commander, allows others", () => {
    expect(checkRemove(start, "a").ok).toBe(false);
    expect(checkRemove(start, "b").ok).toBe(true);
    expect(checkRemove(start, "nobody").ok).toBe(false);
  });

  it("add only allows non-commander roles and new people", () => {
    expect(checkAdd(start, "z", "responder").ok).toBe(true);
    expect(checkAdd(start, "z", "commander").ok).toBe(false);
    expect(checkAdd(start, "z", "boss").ok).toBe(false);
    expect(checkAdd(start, "b", "observer").ok).toBe(false);
  });

  it("self-join allows responder or observer once", () => {
    expect(checkSelfJoin(start, "z", "observer").ok).toBe(true);
    expect(checkSelfJoin(start, "z", "comms").ok).toBe(false);
    expect(checkSelfJoin(start, "b", "responder").ok).toBe(false);
  });
});
