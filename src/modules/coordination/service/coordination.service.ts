import { Prisma } from "@/generated/prisma/client";
import { requireCan, type PublicUser } from "@/modules/identity";
import { getIncidentContext, type IncidentContext } from "@/modules/incidents";
import { recordEvent } from "@/modules/timeline";
import { db } from "@/shared/lib/db";
import { AppError } from "@/shared/lib/errors";
import {
  applyHandover,
  checkAdd,
  checkHandover,
  checkRemove,
  checkSelfJoin,
  commanderOf,
  type ActiveParticipant,
  type Check,
} from "../domain/commander-rules";
import type { AddParticipantInput, HandoverInput, JoinInput } from "../schemas/participant.schema";

type Tx = Prisma.TransactionClient;

function assertOk(check: Check): void {
  if (!check.ok) throw new AppError("VALIDATION", check.reason);
}

function assertOpen(context: IncidentContext) {
  if (context.status === "closed") {
    throw new AppError("VALIDATION", "Closed incidents cannot change participants.");
  }
}

async function activeParticipants(tx: Tx, incidentId: string): Promise<ActiveParticipant[]> {
  const rows = await tx.participant.findMany({ where: { incidentId, leftAt: null } });
  return rows.map((row) => ({ userId: row.userId, role: row.role }));
}

async function requireAssignableUser(tx: Tx, userId: string) {
  const person = await tx.user.findUnique({ where: { id: userId } });
  if (!person || !person.active) throw new AppError("NOT_FOUND", "Person not found");
  return person;
}

/**
 * Serialise concurrent changes to one incident's people: bump the incident version only if it is
 * still what we read. A racing request fails with 409 instead of corrupting the roles.
 */
async function lockIncident(tx: Tx, incidentId: string): Promise<void> {
  const row = await tx.incident.findUnique({
    where: { id: incidentId },
    select: { version: true },
  });
  const result = await tx.incident.updateMany({
    where: { id: incidentId, version: row?.version ?? -1 },
    data: { version: { increment: 1 } },
  });
  if (result.count === 0) {
    throw new AppError(
      "CONFLICT",
      "This incident was changed by someone else. Refresh and try again.",
    );
  }
}

/** Unique-index violations (two commanders) surface as a friendly conflict. */
function rethrow(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    throw new AppError("CONFLICT", "Someone else just changed the roles. Refresh and try again.");
  }
  throw error;
}

export async function addParticipant(
  actor: PublicUser,
  key: string,
  input: AddParticipantInput,
): Promise<void> {
  const context = await getIncidentContext(actor, key);
  requireCan(actor, "participants.manage", context.permissionContext);
  assertOpen(context);

  await db
    .$transaction(async (tx) => {
      const person = await requireAssignableUser(tx, input.userId);
      if (person.role === "viewer") {
        throw new AppError("VALIDATION", "Viewers cannot take part in an incident.");
      }
      assertOk(checkAdd(await activeParticipants(tx, context.id), input.userId, input.role));
      await lockIncident(tx, context.id);
      await tx.participant.create({
        data: { incidentId: context.id, userId: input.userId, role: input.role },
      });
      await recordEvent(tx, {
        incidentId: context.id,
        type: "role_change",
        actorId: actor.id,
        payload: { action: "added", userId: person.id, name: person.name, role: input.role },
      });
    })
    .catch(rethrow);
}

export async function joinIncident(
  actor: PublicUser,
  key: string,
  input: JoinInput,
): Promise<void> {
  requireCan(actor, "incident.join");
  const context = await getIncidentContext(actor, key);
  assertOpen(context);

  await db
    .$transaction(async (tx) => {
      assertOk(checkSelfJoin(await activeParticipants(tx, context.id), actor.id, input.role));
      await lockIncident(tx, context.id);
      await tx.participant.create({
        data: { incidentId: context.id, userId: actor.id, role: input.role },
      });
      await recordEvent(tx, {
        incidentId: context.id,
        type: "role_change",
        actorId: actor.id,
        payload: { action: "joined", userId: actor.id, name: actor.name, role: input.role },
      });
    })
    .catch(rethrow);
}

/** Commander/admin can remove anyone except the commander; people can always leave themselves. */
export async function removeParticipant(
  actor: PublicUser,
  key: string,
  userId: string,
): Promise<void> {
  const context = await getIncidentContext(actor, key);
  assertOpen(context);
  if (userId !== actor.id) requireCan(actor, "participants.manage", context.permissionContext);

  await db
    .$transaction(async (tx) => {
      const participants = await activeParticipants(tx, context.id);
      assertOk(checkRemove(participants, userId));
      const person = await tx.user.findUnique({ where: { id: userId }, select: { name: true } });
      await lockIncident(tx, context.id);
      await tx.participant.updateMany({
        where: { incidentId: context.id, userId, leftAt: null },
        data: { leftAt: new Date() },
      });
      await recordEvent(tx, {
        incidentId: context.id,
        type: "role_change",
        actorId: actor.id,
        payload: {
          action: userId === actor.id ? "left" : "removed",
          userId,
          name: person?.name ?? "",
        },
      });
    })
    .catch(rethrow);
}

/**
 * Hand over command. The new commander is added if they are not involved yet, and the previous
 * commander stays on as a responder. Demote first, then promote, so the partial unique index
 * (one active commander) is never violated.
 */
export async function handoverCommand(
  actor: PublicUser,
  key: string,
  input: HandoverInput,
): Promise<void> {
  const context = await getIncidentContext(actor, key);
  requireCan(actor, "participants.manage", context.permissionContext);
  assertOpen(context);

  await db
    .$transaction(async (tx) => {
      const person = await requireAssignableUser(tx, input.toUserId);
      if (person.role === "viewer") {
        throw new AppError("VALIDATION", "A viewer cannot be the commander.");
      }
      const participants = await activeParticipants(tx, context.id);
      assertOk(checkHandover(participants, input.toUserId));
      const previous = commanderOf(participants);
      const after = applyHandover(participants, input.toUserId);

      await lockIncident(tx, context.id);
      if (previous) {
        await tx.participant.updateMany({
          where: { incidentId: context.id, userId: previous.userId, leftAt: null },
          data: { role: "responder" },
        });
      }
      const existing = participants.some((p) => p.userId === input.toUserId);
      if (existing) {
        await tx.participant.updateMany({
          where: { incidentId: context.id, userId: input.toUserId, leftAt: null },
          data: { role: "commander" },
        });
      } else {
        await tx.participant.create({
          data: { incidentId: context.id, userId: input.toUserId, role: "commander" },
        });
      }

      const commanders = after.filter((p) => p.role === "commander");
      if (commanders.length !== 1) throw new AppError("INTERNAL", "Role invariant violated");

      await recordEvent(tx, {
        incidentId: context.id,
        type: "role_change",
        actorId: actor.id,
        payload: {
          action: "handover",
          from: previous?.userId ?? null,
          to: person.id,
          name: person.name,
          addedToIncident: !existing,
        },
      });
    })
    .catch(rethrow);
}
