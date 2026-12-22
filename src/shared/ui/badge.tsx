import type { HTMLAttributes } from "react";
import { cn } from "@/shared/lib/utils";

/** Generic pill. Severity/status colours are passed in via `className` from design tokens. */
export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        className,
      )}
      {...props}
    />
  );
}
