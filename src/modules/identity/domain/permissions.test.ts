import { describe, expect, it } from "vitest";
import { ACTIONS, can, type AccountRole, type Action, type PermissionContext } from "./permissions";

const NONE: PermissionContext = {};
const PARTICIPANT: PermissionContext = { isParticipant: true };
const COMMANDER: PermissionContext = { isCommander: true };
const OWNER: PermissionContext = { isParticipant: true, isOwner: true };

type Row = [AccountRole, Action, PermissionContext, boolean];

const rows: Row[] = [
  // view: everyone
  ["viewer", "incident.view", NONE, true],
  ["member", "incident.view", NONE, true],
  ["admin", "incident.view", NONE, true],

  // declare / join: not viewers
  ["viewer", "incident.declare", NONE, false],
  ["member", "incident.declare", NONE, true],
  ["admin", "incident.declare", NONE, true],
  ["viewer", "incident.join", NONE, false],
  ["member", "incident.join", NONE, true],

  // post update/note: participants (commander counts) and admin
  ["viewer", "timeline.post", PARTICIPANT, false],
  ["member", "timeline.post", NONE, false],
  ["member", "timeline.post", PARTICIPANT, true],
  ["member", "timeline.post", COMMANDER, true],
  ["admin", "timeline.post", NONE, true],

  // change severity/status, resolve, close, reopen resolved: commander and admin
  ["viewer", "incident.change", COMMANDER, false],
  ["member", "incident.change", PARTICIPANT, false],
  ["member", "incident.change", COMMANDER, true],
  ["admin", "incident.change", NONE, true],
  ["member", "incident.resolve", PARTICIPANT, false],
  ["member", "incident.resolve", COMMANDER, true],
  ["admin", "incident.resolve", NONE, true],
  ["member", "incident.close", PARTICIPANT, false],
  ["member", "incident.close", COMMANDER, true],
  ["admin", "incident.close", NONE, true],
  ["member", "incident.reopenResolved", COMMANDER, true],
  ["member", "incident.reopenResolved", PARTICIPANT, false],

  // reopen closed: admin only
  ["member", "incident.reopenClosed", COMMANDER, false],
  ["viewer", "incident.reopenClosed", NONE, false],
  ["admin", "incident.reopenClosed", NONE, true],

  // manage participants / handover: commander and admin
  ["member", "participants.manage", PARTICIPANT, false],
  ["member", "participants.manage", COMMANDER, true],
  ["admin", "participants.manage", NONE, true],
  ["viewer", "participants.manage", COMMANDER, false],

  // action items
  ["viewer", "actions.create", PARTICIPANT, false],
  ["member", "actions.create", NONE, false],
  ["member", "actions.create", PARTICIPANT, true],
  ["admin", "actions.create", NONE, true],
  ["member", "actions.update", PARTICIPANT, false],
  ["member", "actions.update", OWNER, true],
  ["member", "actions.update", COMMANDER, true],
  ["admin", "actions.update", NONE, true],
  ["viewer", "actions.update", OWNER, false],

  // postmortem
  ["viewer", "postmortem.edit", PARTICIPANT, false],
  ["member", "postmortem.edit", NONE, false],
  ["member", "postmortem.edit", PARTICIPANT, true],
  ["admin", "postmortem.edit", NONE, true],

  // admin area
  ["viewer", "admin.manage", NONE, false],
  ["member", "admin.manage", COMMANDER, false],
  ["admin", "admin.manage", NONE, true],
];

describe("permissions matrix", () => {
  it.each(rows)("%s / %s / %j -> %s", (role, action, context, expected) => {
    expect(can(role, action, context)).toBe(expected);
  });

  it("viewers can only view", () => {
    const everything: PermissionContext = { isCommander: true, isParticipant: true, isOwner: true };
    const allowed = ACTIONS.filter((action) => can("viewer", action, everything));
    expect(allowed).toEqual(["incident.view"]);
  });

  it("admins can do everything without any incident context", () => {
    expect(ACTIONS.every((action) => can("admin", action))).toBe(true);
  });
});
