import { SEVERITIES, type Severity } from "@/shared/config/design-tokens";
import { Badge } from "./badge";

/** Severity pill: colour + text label (never colour alone). */
export function SeverityBadge({
  severity,
  withName = false,
}: {
  severity: number;
  withName?: boolean;
}) {
  const entry = SEVERITIES[severity as Severity];
  if (!entry) return <Badge>SEV{severity}</Badge>;
  return (
    <Badge className={entry.badge}>
      {entry.label}
      {withName ? ` · ${entry.name}` : ""}
    </Badge>
  );
}
