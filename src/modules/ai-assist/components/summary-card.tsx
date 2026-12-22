"use client";

import { useMutation } from "@tanstack/react-query";
import { Check, Copy, Sparkles } from "lucide-react";
import { useState } from "react";
import { fetchJson } from "@/shared/lib/fetch-json";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import type { GeneratedSummary } from "../service/ai.service";

/** Optional helper: drafts a plain-language summary to paste into an update. Never saved automatically. */
export function SummaryCard({ incidentKey }: { incidentKey: string }) {
  const [text, setText] = useState("");
  const [meta, setMeta] = useState<Pick<GeneratedSummary, "source" | "note"> | null>(null);
  const [copied, setCopied] = useState(false);

  const generate = useMutation({
    mutationFn: () =>
      fetchJson<GeneratedSummary>(`/api/incidents/${incidentKey}/summary`, { method: "POST" }),
    onSuccess: (result) => {
      setText(result.text);
      setMeta({ source: result.source, note: result.note });
      setCopied(false);
    },
  });

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Stakeholder summary</CardTitle>
        <CardDescription>
          Draft a plain-language summary from the timeline. Edit it, then copy it into an update.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={generate.isPending}
            onClick={() => generate.mutate()}
          >
            <Sparkles className="size-4" />
            {generate.isPending ? "Drafting…" : text ? "Regenerate" : "Generate summary"}
          </Button>
        </div>

        {generate.isError && (
          <p role="alert" className="text-destructive text-sm">
            {generate.error.message}
          </p>
        )}

        {meta && (
          <>
            <p className="text-muted-foreground text-xs" role="status">
              {meta.source === "ai"
                ? "AI draft. Review before you share it."
                : `Template draft. ${meta.note ?? ""}`.trim()}
            </p>
            <textarea
              aria-label="Stakeholder summary"
              rows={6}
              maxLength={2000}
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                setCopied(false);
              }}
              className="border-input w-full resize-y rounded-md border bg-transparent px-3 py-2 text-sm"
            />
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={async () => {
                  await navigator.clipboard.writeText(text);
                  setCopied(true);
                }}
              >
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
