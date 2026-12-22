/**
 * Permissions matrix (single source of truth, see docs/permissions.md).
 * Pure: no Prisma, no HTTP. Routes, services and the UI all call `can`.
 */

export type AccountRole = "admin" | "member" | "viewer";

export const ACTIONS = [
  "incident.view",
  "incident.declare",
  "incident.join",
  "timeline.post",
  "incident.change", // change severity / status
  "incident.resolve",
  "incident.close",
  "incident.reopenResolved",
  "incident.reopenClosed",
  "participants.manage", // add/remove participants, hand over commander
  "actions.create",
  "actions.update",
  "postmortem.edit",
  "admin.manage", // users and services
] as const;

export type Action = (typeof ACTIONS)[number];

export interface PermissionContext {
  /** Actor is the active commander of the incident in question. */
  isCommander?: boolean;
  /** Actor is a participant of the incident (a commander counts as a participant). */
  isParticipant?: boolean;
  /** Actor owns the action item in question. */
  isOwner?: boolean;
}

type Rule = (role: AccountRole, ctx: Required<PermissionContext>) => boolean;

const isAdmin = (role: AccountRole) => role === "admin";
const isMember = (role: AccountRole) => role === "member";

const RULES: Record<Action, Rule> = {
  "incident.view": () => true,
  "incident.declare": (role) => role !== "viewer",
  "incident.join": (role) => role !== "viewer",
  "timeline.post": (role, c) => isAdmin(role) || (isMember(role) && c.isParticipant),
  "incident.change": (role, c) => isAdmin(role) || (isMember(role) && c.isCommander),
  "incident.resolve": (role, c) => isAdmin(role) || (isMember(role) && c.isCommander),
  "incident.close": (role, c) => isAdmin(role) || (isMember(role) && c.isCommander),
  "incident.reopenResolved": (role, c) => isAdmin(role) || (isMember(role) && c.isCommander),
  "incident.reopenClosed": (role) => isAdmin(role),
  "participants.manage": (role, c) => isAdmin(role) || (isMember(role) && c.isCommander),
  "actions.create": (role, c) => isAdmin(role) || (isMember(role) && c.isParticipant),
  "actions.update": (role, c) => isAdmin(role) || (isMember(role) && (c.isCommander || c.isOwner)),
  "postmortem.edit": (role, c) => isAdmin(role) || (isMember(role) && c.isParticipant),
  "admin.manage": (role) => isAdmin(role),
};

/** Whether an account with `role` may perform `action` given the optional incident context. */
export function can(role: AccountRole, action: Action, context: PermissionContext = {}): boolean {
  const isCommander = context.isCommander ?? false;
  const ctx: Required<PermissionContext> = {
    isCommander,
    isParticipant: (context.isParticipant ?? false) || isCommander,
    isOwner: context.isOwner ?? false,
  };
  return RULES[action](role, ctx);
}
