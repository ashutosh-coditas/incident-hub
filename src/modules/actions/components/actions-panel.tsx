"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { fetchJson } from "@/shared/lib/fetch-json";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Select } from "@/shared/ui/select";
import { ACTION_STATUSES, isFinished, type ActionStatus } from "../domain/action-status";
import type { ActionDto } from "../service/action.service";
import { ActionDue } from "./action-due";

const STATUS_LABEL: Record<ActionStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  done: "Done",
  dropped: "Dropped",
};

interface Props {
  incidentKey: string;
  currentUserId: string;
  canCreate: boolean;
  /** Commander or admin: may update any action. */
  lead: boolean;
}

/** Actions for one incident: create, move through the status flow, drop with a reason. */
export function ActionsPanel({ incidentKey, currentUserId, canCreate, lead }: Props) {
  const queryClient = useQueryClient();
  const base = `/api/incidents/${incidentKey}/actions`;
  const [title, setTitle] = useState("");
  const [ownerId, setOwnerId] = useState(currentUserId);
  const [kind, setKind] = useState("mitigation");
  const [date, setDate] = useState("");
  const [dropping, setDropping] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const list = useQuery({
    queryKey: ["actions", incidentKey],
    queryFn: () => fetchJson<{ actions: ActionDto[] }>(base),
    refetchInterval: 10_000,
  });
  const people = useQuery({
    queryKey: ["people"],
    queryFn: () =>
      fetchJson<{ people: { id: string; name: string; role: string }[] }>("/api/people"),
    enabled: canCreate,
    staleTime: 60_000,
  });

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["actions", incidentKey] }),
      queryClient.invalidateQueries({ queryKey: ["timeline", incidentKey] }),
    ]);

  const create = useMutation({
    mutationFn: () =>
      fetchJson(base, {
        method: "POST",
        body: JSON.stringify({
          title,
          ownerId,
          kind,
          dueAt: date ? new Date(`${date}T23:59:59`).toISOString() : undefined,
        }),
      }),
    onSuccess: async () => {
      setTitle("");
      setDate("");
      await refresh();
    },
  });

  const update = useMutation({
    mutationFn: ({
      id,
      ...body
    }: {
      id: string;
      status: string;
      dropReason?: string;
      version: number;
    }) => fetchJson(`/api/actions/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    onSuccess: async () => {
      setDropping(null);
      setReason("");
      await refresh();
    },
  });

  const actions = list.data?.actions ?? [];
  const owners = (people.data?.people ?? []).filter((person) => person.role !== "viewer");
  const error = create.error ?? update.error;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Actions</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {list.isLoading && <p className="text-muted-foreground text-sm">Loading actions…</p>}
        {list.isError && <p className="text-destructive text-sm">Could not load actions.</p>}
        {!list.isLoading && actions.length === 0 && (
          <p className="text-muted-foreground text-sm">No actions yet.</p>
        )}

        <ul className="flex flex-col divide-y">
          {actions.map((action) => {
            const mine = action.owner.id === currentUserId;
            const canUpdate = lead || mine;
            return (
              <li key={action.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p
                    className={
                      isFinished(action.status)
                        ? "text-muted-foreground text-sm break-words line-through"
                        : "text-sm font-medium break-words"
                    }
                  >
                    {action.title}
                  </p>
                  <Badge className="border-border bg-muted text-muted-foreground">
                    {action.kind === "follow_up" ? "Follow-up" : "Mitigation"}
                  </Badge>
                </div>
                <div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <span>
                    Owner: <span className="text-foreground">{action.owner.name}</span>
                    {mine && " (you)"}
                  </span>
                  <ActionDue dueAt={action.dueAt} status={action.status} />
                </div>
                {action.dropReason && (
                  <p className="text-muted-foreground text-xs">Dropped: {action.dropReason}</p>
                )}
                {canUpdate ? (
                  <Select
                    aria-label={`Status of ${action.title}`}
                    className="h-8 w-40 text-xs"
                    value={action.status}
                    disabled={update.isPending}
                    onChange={(event) => {
                      const status = event.target.value;
                      if (status === "dropped") {
                        setDropping(action.id);
                        return;
                      }
                      update.mutate({ id: action.id, status, version: action.version });
                    }}
                  >
                    {ACTION_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_LABEL[status]}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <Badge className="border-border bg-muted w-fit">
                    {STATUS_LABEL[action.status]}
                  </Badge>
                )}
                {dropping === action.id && (
                  <form
                    className="flex flex-wrap gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      update.mutate({
                        id: action.id,
                        status: "dropped",
                        dropReason: reason,
                        version: action.version,
                      });
                    }}
                  >
                    <Input
                      aria-label="Reason for dropping"
                      placeholder="Why is this being dropped?"
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      className="h-8 min-w-48 flex-1 text-xs"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={reason.trim().length < 3 || update.isPending}
                    >
                      Drop
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setDropping(null)}
                    >
                      Cancel
                    </Button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>

        {canCreate && (
          <form
            className="flex flex-col gap-2 border-t pt-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (title.trim().length >= 3 && ownerId) create.mutate();
            }}
          >
            <span className="text-muted-foreground text-xs font-medium uppercase">Add action</span>
            <Input
              aria-label="Action title"
              placeholder="e.g. Roll back deploy 482"
              value={title}
              maxLength={200}
              onChange={(event) => setTitle(event.target.value)}
            />
            <div className="grid grid-cols-2 gap-2">
              <Select
                aria-label="Owner"
                value={ownerId}
                onChange={(e) => setOwnerId(e.target.value)}
              >
                {owners.length === 0 && <option value={currentUserId}>Me</option>}
                {owners.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </Select>
              <Select aria-label="Kind" value={kind} onChange={(e) => setKind(e.target.value)}>
                <option value="mitigation">Mitigation</option>
                <option value="follow_up">Follow-up</option>
              </Select>
              <Input
                type="date"
                aria-label="Due date"
                value={date}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(event) => setDate(event.target.value)}
                className="col-span-2 sm:col-span-1"
              />
              <Button type="submit" disabled={create.isPending || title.trim().length < 3}>
                {create.isPending ? "Adding…" : "Add action"}
              </Button>
            </div>
          </form>
        )}

        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error.message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
