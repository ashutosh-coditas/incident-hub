import { isActionOverdue, listMyActions, type ActionDto } from "@/modules/actions";
import type { PublicUser } from "@/modules/identity";
import { getUpdateState } from "@/modules/timeline";
import { listIncidents, listIncidentsQuerySchema, type IncidentSummary } from "@/modules/incidents";
import {
  buildCounters,
  sortActive,
  sortRecentlyResolved,
  type Counters,
} from "../domain/dashboard";

const RECENT_LIMIT = 5;

export interface DashboardData {
  generatedAt: string;
  counters: Counters & { myOpenActions: number; myOverdueActions: number };
  active: IncidentSummary[];
  recentlyResolved: IncidentSummary[];
  myActions: ActionDto[];
}

/** Read-only overview for the signed-in user. All numbers come from the lists returned with them. */
export async function getDashboard(user: PublicUser): Promise<DashboardData> {
  const now = new Date();
  const [active, resolved, myActions] = await Promise.all([
    listIncidents(listIncidentsQuerySchema.parse({ status: "active" })),
    listIncidents(listIncidentsQuerySchema.parse({ status: "resolved", sort: "newest" })),
    listMyActions(user),
  ]);

  const sortedActive = sortActive(active);
  const counters = buildCounters(
    sortedActive,
    now,
    (due, at) => getUpdateState(due, at) === "overdue",
  );
  return {
    generatedAt: now.toISOString(),
    counters: {
      ...counters,
      myOpenActions: myActions.length,
      myOverdueActions: myActions.filter(
        (action) => action.dueAt && isActionOverdue(new Date(action.dueAt), action.status, now),
      ).length,
    },
    active: sortedActive,
    recentlyResolved: sortRecentlyResolved(resolved).slice(0, RECENT_LIMIT),
    myActions,
  };
}
