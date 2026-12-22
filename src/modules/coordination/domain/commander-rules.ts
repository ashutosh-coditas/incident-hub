/**
 * Participant rules (pure). The invariant: an incident always has exactly ONE active commander
 * once it has one, and handover is the only way to change who it is.
 */
export const PARTICIPANT_ROLES = ["commander", "comms", "responder", "observer"] as const;
export type ParticipantRole = (typeof PARTICIPANT_ROLES)[number];

/** Roles that can be assigned directly (commander only changes through a handover). */
export const ASSIGNABLE_ROLES = ["comms", "responder", "observer"] as const;
export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number];

/** Roles a member can take for themselves. */
export const SELF_JOIN_ROLES = ["responder", "observer"] as const;

export interface ActiveParticipant {
  userId: string;
  role: ParticipantRole;
}

export type Check = { ok: true } | { ok: false; reason: string };
const ok: Check = { ok: true };
const fail = (reason: string): Check => ({ ok: false, reason });

export function commanderOf(participants: ActiveParticipant[]): ActiveParticipant | undefined {
  return participants.find((p) => p.role === "commander");
}

export function checkAdd(participants: ActiveParticipant[], userId: string, role: string): Check {
  if (!(ASSIGNABLE_ROLES as readonly string[]).includes(role)) {
    return fail("Choose comms, responder or observer. Use handover to change the commander.");
  }
  if (participants.some((p) => p.userId === userId)) {
    return fail("This person is already part of the incident.");
  }
  return ok;
}

export function checkSelfJoin(
  participants: ActiveParticipant[],
  userId: string,
  role: string,
): Check {
  if (!(SELF_JOIN_ROLES as readonly string[]).includes(role)) {
    return fail("You can join as a responder or observer.");
  }
  if (participants.some((p) => p.userId === userId))
    return fail("You are already part of this incident.");
  return ok;
}

export function checkRemove(participants: ActiveParticipant[], userId: string): Check {
  const target = participants.find((p) => p.userId === userId);
  if (!target) return fail("This person is not part of the incident.");
  if (target.role === "commander") return fail("Hand over command before removing the commander.");
  return ok;
}

export function checkHandover(participants: ActiveParticipant[], toUserId: string): Check {
  if (commanderOf(participants)?.userId === toUserId)
    return fail("This person is already the commander.");
  return ok;
}

/**
 * Result of a handover: the new person is the only commander (added if they were not involved),
 * and the previous commander stays on as a responder.
 */
export function applyHandover(
  participants: ActiveParticipant[],
  toUserId: string,
): ActiveParticipant[] {
  const next = participants.map<ActiveParticipant>((p) => {
    if (p.role === "commander") return { ...p, role: "responder" };
    if (p.userId === toUserId) return { ...p, role: "commander" };
    return p;
  });
  if (!next.some((p) => p.userId === toUserId)) next.push({ userId: toUserId, role: "commander" });
  return next;
}
