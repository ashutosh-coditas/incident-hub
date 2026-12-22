"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchJson } from "@/shared/lib/fetch-json";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";
import { detectSecrets } from "../domain/secrets";
import { timelineQueryKey } from "./timeline-feed";

const TEMPLATE = "What we know:\nImpact:\nNext step:\nNext update by:";
const MAX = 2000;

type Mode = "update" | "note";

export function UpdateComposer({ incidentKey }: { incidentKey: string }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("update");
  const [text, setText] = useState("");

  const suspected = detectSecrets(text);

  const post = useMutation({
    mutationFn: () =>
      fetchJson(`/api/incidents/${incidentKey}/${mode === "update" ? "updates" : "notes"}`, {
        method: "POST",
        body: JSON.stringify({ message: text }),
      }),
    onSuccess: async () => {
      setText("");
      await queryClient.invalidateQueries({ queryKey: timelineQueryKey(incidentKey) });
      router.refresh();
    },
  });

  const empty = text.trim().length === 0;

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!empty && !post.isPending) post.mutate();
      }}
    >
      <div className="flex items-center gap-2" role="tablist" aria-label="Post type">
        {(["update", "note"] as const).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => setMode(value)}
            className={cn(
              "rounded-md px-3 py-1 text-sm font-medium",
              mode === value
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-muted",
            )}
          >
            {value === "update" ? "Status update" : "Note"}
          </button>
        ))}
        {mode === "update" && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="ml-auto"
            onClick={() => setText(TEMPLATE)}
          >
            Use template
          </Button>
        )}
      </div>

      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={MAX}
        rows={5}
        aria-label={mode === "update" ? "Status update" : "Note"}
        placeholder={
          mode === "update"
            ? "What do stakeholders and responders need to know right now?"
            : "Add context for the timeline"
        }
        className="border-input placeholder:text-muted-foreground w-full resize-y rounded-md border bg-transparent px-3 py-2 text-sm"
      />

      <p className="text-muted-foreground flex items-start gap-2 text-xs">
        <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
        The timeline is permanent and cannot be edited. Never paste passwords, tokens or personal
        data.
      </p>
      {suspected.length > 0 && (
        <p
          role="alert"
          className="text-sev-1 border-sev-1/40 bg-sev-1/10 rounded-md border px-3 py-2 text-sm"
        >
          This looks like it contains {suspected.join(", ")}. Remove it before posting.
        </p>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={empty || post.isPending}>
          {post.isPending ? "Posting…" : mode === "update" ? "Post update" : "Add note"}
        </Button>
        <span className="text-muted-foreground font-mono text-xs">
          {text.length}/{MAX}
        </span>
        {post.isError && (
          <p role="alert" className="text-destructive text-sm">
            {post.error.message}
          </p>
        )}
      </div>
    </form>
  );
}
