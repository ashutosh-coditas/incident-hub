"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchJson } from "@/shared/lib/fetch-json";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Select } from "@/shared/ui/select";
import { STATUSES } from "@/shared/config/design-tokens";
import { SEVERITIES } from "@/shared/config/design-tokens";
import { ACTIVE_STATUSES, checkStatusChange } from "../domain/incident-state-machine";
import type { IncidentDetail, IncidentPermissions } from "../service/incident.service";

type Panel = "resolve" | "close" | "reopen" | null;

const textareaClass =
  "border-input placeholder:text-muted-foreground w-full resize-y rounded-md border bg-transparent px-3 py-2 text-sm";

/** Commander controls. Buttons are hidden when not permitted; the server enforces it regardless. */
export function IncidentActions({
  incident,
  permissions,
}: {
  incident: IncidentDetail;
  permissions: IncidentPermissions;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [panel, setPanel] = useState<Panel>(null);
  const [text, setText] = useState("");

  const refresh = async () => {
    setPanel(null);
    setText("");
    await queryClient.invalidateQueries({ queryKey: ["timeline", incident.key] });
    router.refresh();
  };

  const base = `/api/incidents/${incident.key}`;
  const send = (url: string, method: string, body: unknown) =>
    fetchJson(url, { method, body: JSON.stringify(body) });

  const change = useMutation({
    mutationFn: (body: { status?: string; severity?: number }) =>
      send(base, "PATCH", { ...body, version: incident.version }),
    onSuccess: refresh,
  });
  const resolve = useMutation({
    mutationFn: () => send(`${base}/resolve`, "POST", { summary: text, version: incident.version }),
    onSuccess: refresh,
  });
  const close = useMutation({
    mutationFn: () =>
      send(`${base}/close`, "POST", {
        skipReason: incident.hasPostmortem ? undefined : text,
        version: incident.version,
      }),
    onSuccess: refresh,
  });
  const reopen = useMutation({
    mutationFn: () =>
      send(`${base}/reopen`, "POST", { reason: text || undefined, version: incident.version }),
    onSuccess: refresh,
  });

  const {
    change: canChange,
    resolve: canResolve,
    close: canClose,
    reopen: canReopen,
  } = permissions;
  if (!canChange && !canResolve && !canClose && !canReopen) return null;

  const error =
    change.error?.message ??
    resolve.error?.message ??
    close.error?.message ??
    reopen.error?.message;
  const busy = change.isPending || resolve.isPending || close.isPending || reopen.isPending;

  const openPanel = (next: Panel) => {
    change.reset();
    resolve.reset();
    close.reset();
    reopen.reset();
    setText("");
    setPanel(panel === next ? null : next);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Commander controls</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {canChange && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Status</span>
              <Select
                value={incident.status}
                disabled={busy}
                onChange={(event) => change.mutate({ status: event.target.value })}
              >
                {ACTIVE_STATUSES.map((status) => (
                  <option
                    key={status}
                    value={status}
                    disabled={
                      status !== incident.status && !checkStatusChange(incident.status, status).ok
                    }
                  >
                    {STATUSES[status].label}
                  </option>
                ))}
              </Select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted-foreground">Severity</span>
              <Select
                value={incident.severity}
                disabled={busy}
                onChange={(event) => change.mutate({ severity: Number(event.target.value) })}
              >
                {Object.entries(SEVERITIES).map(([value, entry]) => (
                  <option key={value} value={value}>
                    {entry.label} · {entry.name}
                  </option>
                ))}
              </Select>
            </label>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {canResolve && (
            <Button variant="outline" onClick={() => openPanel("resolve")} disabled={busy}>
              Resolve…
            </Button>
          )}
          {canClose && (
            <Button variant="outline" onClick={() => openPanel("close")} disabled={busy}>
              Close…
            </Button>
          )}
          {canReopen && (
            <Button variant="outline" onClick={() => openPanel("reopen")} disabled={busy}>
              Reopen…
            </Button>
          )}
        </div>

        {panel && (
          <form
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (panel === "resolve") resolve.mutate();
              if (panel === "close") close.mutate();
              if (panel === "reopen") reopen.mutate();
            }}
          >
            <label className="flex flex-col gap-1 text-sm">
              <span className="font-medium">
                {panel === "resolve" && "Resolution summary (required)"}
                {panel === "close" &&
                  (incident.hasPostmortem
                    ? "A postmortem is on file. Close the incident?"
                    : "No postmortem yet. Why is it being skipped? (required)")}
                {panel === "reopen" && "Reason (optional)"}
              </span>
              {!(panel === "close" && incident.hasPostmortem) && (
                <textarea
                  rows={3}
                  value={text}
                  maxLength={panel === "reopen" ? 500 : 2000}
                  onChange={(event) => setText(event.target.value)}
                  className={textareaClass}
                  placeholder={
                    panel === "resolve"
                      ? "What fixed it, and how do we know?"
                      : panel === "close"
                        ? "e.g. Minor issue with no learnings to record"
                        : "What happened?"
                  }
                />
              )}
            </label>
            {panel === "close" && !incident.hasPostmortem && (
              <Link
                href={`/incidents/${incident.key}/postmortem`}
                className="text-primary text-sm underline"
              >
                Write a postmortem instead
              </Link>
            )}
            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={
                  busy ||
                  (panel === "resolve" && text.trim().length < 5) ||
                  (panel === "close" && !incident.hasPostmortem && text.trim().length < 3)
                }
              >
                {panel === "resolve"
                  ? "Resolve incident"
                  : panel === "close"
                    ? "Close incident"
                    : "Reopen incident"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setPanel(null)}>
                Cancel
              </Button>
            </div>
          </form>
        )}

        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
