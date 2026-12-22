"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SEVERITIES } from "@/shared/config/design-tokens";
import { fetchJson } from "@/shared/lib/fetch-json";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { declareIncidentSchema } from "../schemas/incident.schema";
import type { IncidentDetail } from "../service/incident.service";

interface ServiceOption {
  id: string;
  name: string;
  owningTeam: string;
}

/** Declare an incident: title, severity chips, impacted services. Optimised for speed. */
export function DeclareForm({ services }: { services: ServiceOption[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<number | null>(null);
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const declare = useMutation({
    mutationFn: (body: unknown) =>
      fetchJson<{ incident: IncidentDetail }>("/api/incidents", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: ({ incident }) => router.push(`/incidents/${incident.key}`),
  });

  const toggleService = (id: string) =>
    setServiceIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );

  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (declare.isPending || declare.isSuccess) return; // guards double-clicks
        const parsed = declareIncidentSchema.safeParse({
          title,
          description: description || undefined,
          severity: severity ?? 0,
          serviceIds,
        });
        if (!parsed.success) {
          const next: Record<string, string> = {};
          for (const issue of parsed.error.issues) {
            const key = String(issue.path[0] ?? "_");
            if (!(key in next)) next[key] = issue.message;
          }
          setErrors(next);
          return;
        }
        setErrors({});
        declare.mutate(parsed.data);
      }}
    >
      <div className="flex flex-col gap-1">
        <label htmlFor="title" className="text-sm font-medium">
          What is happening?
        </label>
        <Input
          id="title"
          value={title}
          maxLength={120}
          placeholder="e.g. Checkout returns 500 errors"
          onChange={(event) => setTitle(event.target.value)}
          autoFocus
        />
        {errors.title && <p className="text-destructive text-sm">{errors.title}</p>}
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Severity</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.entries(SEVERITIES).map(([value, entry]) => {
            const selected = severity === Number(value);
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => setSeverity(Number(value))}
                className={cn(
                  "flex flex-col items-start rounded-md border px-3 py-2 text-left text-sm transition-colors",
                  selected ? entry.badge : "border-border hover:bg-muted",
                )}
              >
                <span className="font-semibold">{entry.label}</span>
                <span className="text-muted-foreground text-xs">
                  {entry.name}
                  {entry.updateEveryMinutes
                    ? ` · update every ${entry.updateEveryMinutes} min`
                    : " · no cadence"}
                </span>
              </button>
            );
          })}
        </div>
        {errors.severity && <p className="text-destructive text-sm">Choose a severity</p>}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className="text-sm font-medium">Impacted services</legend>
        <div className="flex flex-wrap gap-2">
          {services.map((service) => {
            const selected = serviceIds.includes(service.id);
            return (
              <button
                key={service.id}
                type="button"
                aria-pressed={selected}
                title={service.owningTeam}
                onClick={() => toggleService(service.id)}
                className={cn(
                  "rounded-full border px-3 py-1 text-sm transition-colors",
                  selected
                    ? "border-primary/50 bg-primary/15 text-primary"
                    : "border-border hover:bg-muted",
                )}
              >
                {service.name}
              </button>
            );
          })}
        </div>
        {errors.serviceIds && <p className="text-destructive text-sm">{errors.serviceIds}</p>}
      </fieldset>

      <div className="flex flex-col gap-1">
        <label htmlFor="description" className="text-sm font-medium">
          Details <span className="text-muted-foreground font-normal">(optional)</span>
        </label>
        <textarea
          id="description"
          rows={3}
          value={description}
          maxLength={2000}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Symptoms, when it started, who is affected"
          className="border-input placeholder:text-muted-foreground w-full resize-y rounded-md border bg-transparent px-3 py-2 text-sm"
        />
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={declare.isPending || declare.isSuccess}>
          {declare.isPending || declare.isSuccess ? "Declaring…" : "Declare incident"}
        </Button>
        {declare.isError && (
          <p role="alert" className="text-destructive text-sm">
            {declare.error.message}
          </p>
        )}
      </div>
    </form>
  );
}
