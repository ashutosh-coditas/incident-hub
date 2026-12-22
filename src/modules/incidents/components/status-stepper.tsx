import { Check } from "lucide-react";
import { STATUSES, type IncidentStatus } from "@/shared/config/design-tokens";
import { cn } from "@/shared/lib/utils";
import { STATUS_ORDER } from "../domain/incident-state-machine";

/** Five-step lifecycle indicator. Current step is highlighted and labelled; works at 360px. */
export function StatusStepper({ status }: { status: IncidentStatus }) {
  const currentIndex = STATUS_ORDER.indexOf(status);
  return (
    <ol className="flex items-center gap-1 overflow-x-auto" aria-label="Incident status">
      {STATUS_ORDER.map((step, index) => {
        const done = index < currentIndex;
        const current = index === currentIndex;
        return (
          <li
            key={step}
            aria-current={current ? "step" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium",
              current && STATUSES[step].badge,
              done && "border-border text-muted-foreground",
              !current && !done && "border-border/50 text-muted-foreground/60",
            )}
          >
            {done && <Check className="size-3" aria-hidden />}
            {STATUSES[step].label}
          </li>
        );
      })}
    </ol>
  );
}
