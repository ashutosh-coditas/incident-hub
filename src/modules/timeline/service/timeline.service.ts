import type { Prisma, TimelineEventType } from "@/generated/prisma/client";
import { db } from "@/shared/lib/db";

/** A Prisma client or interactive-transaction client. */
type Tx = Prisma.TransactionClient;

export interface RecordEventInput {
  incidentId: string;
  type: TimelineEventType;
  actorId: string | null;
  payload?: Prisma.InputJsonObject;
}

/**
 * Append an event. Other modules call this INSIDE their own transaction so the change and its
 * event are saved atomically. There is deliberately no update/delete function (append-only).
 */
export async function recordEvent(tx: Tx, input: RecordEventInput): Promise<void> {
  await tx.timelineEvent.create({
    data: {
      incidentId: input.incidentId,
      type: input.type,
      actorId: input.actorId,
      payload: input.payload ?? {},
    },
  });
}

export interface TimelineEventDto {
  id: string;
  /** Monotonic cursor (bigint serialised as string). */
  seq: string;
  type: TimelineEventType;
  actor: { id: string; name: string } | null;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface TimelinePage {
  events: TimelineEventDto[];
  /** Pass back as `after` on the next poll. */
  cursor: string;
}

const PAGE_LIMIT = 500;

/**
 * Events after `after` (exclusive), oldest first. Ordered by `seq`, which is unique and strictly
 * increasing, so events with identical timestamps keep a stable order and are never duplicated.
 */
export async function listEvents(incidentId: string, after = "0"): Promise<TimelinePage> {
  let afterSeq: bigint;
  try {
    afterSeq = BigInt(after);
  } catch {
    afterSeq = BigInt(0);
  }
  if (afterSeq < BigInt(0)) afterSeq = BigInt(0);

  const rows = await db.timelineEvent.findMany({
    where: { incidentId, seq: { gt: afterSeq } },
    orderBy: { seq: "asc" },
    take: PAGE_LIMIT,
    include: { actor: { select: { id: true, name: true } } },
  });

  const events = rows.map<TimelineEventDto>((row) => ({
    id: row.id,
    seq: row.seq.toString(),
    type: row.type,
    actor: row.actor,
    payload: (row.payload ?? {}) as Record<string, unknown>,
    createdAt: row.createdAt.toISOString(),
  }));

  return { events, cursor: events.length ? events[events.length - 1].seq : afterSeq.toString() };
}

export interface StatusUpdateDto {
  id: string;
  message: string;
  status: string;
  createdAt: string;
}

/** Newest-first status updates only (no notes, actions or role changes). Used by the stakeholder view. */
export async function listStatusUpdates(incidentId: string, limit = 5): Promise<StatusUpdateDto[]> {
  const rows = await db.timelineEvent.findMany({
    where: { incidentId, type: "update" },
    orderBy: { seq: "desc" },
    take: Math.min(Math.max(limit, 1), 50),
  });
  return rows.map((row) => {
    const payload = (row.payload ?? {}) as Record<string, unknown>;
    return {
      id: row.id,
      message: typeof payload.message === "string" ? payload.message : "",
      status: typeof payload.status === "string" ? payload.status : "",
      createdAt: row.createdAt.toISOString(),
    };
  });
}
