import type { SelectHTMLAttributes } from "react";
import { cn } from "@/shared/lib/utils";

/** Native select styled like Input (accessible by default, works well on phones). */
export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "border-input bg-card flex h-10 w-full rounded-md border px-3 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}
