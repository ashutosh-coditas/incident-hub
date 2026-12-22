"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Crown, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchJson } from "@/shared/lib/fetch-json";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Select } from "@/shared/ui/select";

interface Person {
  userId: string;
  name: string;
  role: string;
}

interface Directory {
  people: { id: string; name: string; role: string }[];
}

interface Props {
  incidentKey: string;
  participants: Person[];
  currentUserId: string;
  canManage: boolean;
  canJoin: boolean;
}

/** People involved in the incident: roles, add/remove, self-join and commander handover. */
export function PeoplePanel({
  incidentKey,
  participants,
  currentUserId,
  canManage,
  canJoin,
}: Props) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const base = `/api/incidents/${incidentKey}`;
  const [addUser, setAddUser] = useState("");
  const [addRole, setAddRole] = useState("responder");
  const [handoverTo, setHandoverTo] = useState("");

  const directory = useQuery({
    queryKey: ["people"],
    queryFn: () => fetchJson<Directory>("/api/people"),
    enabled: canManage,
    staleTime: 60_000,
  });

  const done = async () => {
    setAddUser("");
    setHandoverTo("");
    await queryClient.invalidateQueries({ queryKey: ["timeline", incidentKey] });
    router.refresh();
  };

  const post = (path: string, body: unknown) =>
    fetchJson(`${base}${path}`, { method: "POST", body: JSON.stringify(body) });

  const add = useMutation({
    mutationFn: () => post("/participants", { userId: addUser, role: addRole }),
    onSuccess: done,
  });
  const join = useMutation({
    mutationFn: (role: string) => post("/join", { role }),
    onSuccess: done,
  });
  const handover = useMutation({
    mutationFn: () => post("/handover", { toUserId: handoverTo }),
    onSuccess: done,
  });
  const remove = useMutation({
    mutationFn: (userId: string) =>
      fetchJson(`${base}/participants/${userId}`, { method: "DELETE" }),
    onSuccess: done,
  });

  const involved = new Set(participants.map((p) => p.userId));
  const candidates = (directory.data?.people ?? []).filter((p) => p.role !== "viewer");
  const addable = candidates.filter((p) => !involved.has(p.id));
  const handoverable = candidates.filter(
    (p) => participants.find((x) => x.userId === p.id)?.role !== "commander",
  );
  const me = participants.find((p) => p.userId === currentUserId);

  const error = add.error ?? join.error ?? handover.error ?? remove.error;
  const busy = add.isPending || join.isPending || handover.isPending || remove.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">People</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ul className="flex flex-col gap-2 text-sm">
          {participants.map((person) => {
            const isCommander = person.role === "commander";
            const canRemove = !isCommander && (canManage || person.userId === currentUserId);
            return (
              <li key={person.userId} className="flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5 font-medium">
                  {isCommander && <Crown className="text-primary size-3.5 shrink-0" aria-hidden />}
                  <span className="truncate">{person.name}</span>
                  {person.userId === currentUserId && (
                    <span className="text-muted-foreground text-xs font-normal">(you)</span>
                  )}
                </span>
                <span className="flex items-center gap-1">
                  <Badge className="border-border bg-muted text-muted-foreground capitalize">
                    {person.role}
                  </Badge>
                  {canRemove && (
                    <button
                      type="button"
                      aria-label={
                        person.userId === currentUserId ? "Leave incident" : `Remove ${person.name}`
                      }
                      disabled={busy}
                      onClick={() => remove.mutate(person.userId)}
                      className="text-muted-foreground hover:text-foreground rounded p-1 disabled:opacity-50"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </span>
              </li>
            );
          })}
        </ul>

        {canJoin && !me && (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={() => join.mutate("responder")}
            >
              Join as responder
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={() => join.mutate("observer")}
            >
              Observe
            </Button>
          </div>
        )}

        {canManage && (
          <div className="flex flex-col gap-3 border-t pt-4">
            <form
              className="flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (addUser) add.mutate();
              }}
            >
              <span className="text-muted-foreground text-xs font-medium uppercase">
                Add person
              </span>
              <Select
                aria-label="Person"
                value={addUser}
                onChange={(e) => setAddUser(e.target.value)}
              >
                <option value="">Select a person…</option>
                {addable.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </Select>
              <div className="flex gap-2">
                <Select
                  aria-label="Role"
                  value={addRole}
                  onChange={(e) => setAddRole(e.target.value)}
                >
                  <option value="responder">Responder</option>
                  <option value="comms">Comms</option>
                  <option value="observer">Observer</option>
                </Select>
                <Button type="submit" size="sm" className="h-10" disabled={!addUser || busy}>
                  Add
                </Button>
              </div>
            </form>

            <form
              className="flex flex-col gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (handoverTo) handover.mutate();
              }}
            >
              <span className="text-muted-foreground text-xs font-medium uppercase">
                Hand over command
              </span>
              <div className="flex gap-2">
                <Select
                  aria-label="New commander"
                  value={handoverTo}
                  onChange={(e) => setHandoverTo(e.target.value)}
                >
                  <option value="">New commander…</option>
                  {handoverable.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.name}
                    </option>
                  ))}
                </Select>
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  className="h-10"
                  disabled={!handoverTo || busy}
                >
                  Hand over
                </Button>
              </div>
            </form>
          </div>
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
