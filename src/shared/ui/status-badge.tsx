import { STATUSES, type IncidentStatus } from "@/shared/config/design-tokens";
import { Badge } from "./badge";

export function StatusBadge({ status }: { status: IncidentStatus }) {
  const entry = STATUSES[status];
  return <Badge className={entry.badge}>{entry.label}</Badge>;
}
