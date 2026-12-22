"use client";

import { useMutation } from "@tanstack/react-query";
import { Download, RotateCcw, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { fetchJson } from "@/shared/lib/fetch-json";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import type { PostmortemSections } from "../domain/postmortem-builder";

const FIELDS: { name: keyof PostmortemSections; label: string; hint: string; rows: number }[] = [
  { name: "summary", label: "Summary", hint: "What happened, in a few sentences.", rows: 4 },
  { name: "impact", label: "Impact", hint: "Who or what was affected, and for how long.", rows: 4 },
  {
    name: "rootCause",
    label: "Root cause",
    hint: "Which conditions in the system or process allowed this? Focus on causes, not people.",
    rows: 4,
  },
  {
    name: "wentWell",
    label: "What went well",
    hint: "Detection, response, tooling, teamwork.",
    rows: 3,
  },
  {
    name: "wentBadly",
    label: "What went badly",
    hint: "Gaps in systems and process. Stay blameless.",
    rows: 3,
  },
  {
    name: "followUps",
    label: "Follow-ups",
    hint: "Concrete actions to prevent or shorten the next one.",
    rows: 4,
  },
];

interface Props {
  incidentKey: string;
  initial: PostmortemSections;
  draft: PostmortemSections;
  savedBefore: boolean;
  /** The saved text was produced by the AI (and may since have been edited). */
  initialAiGenerated?: boolean;
  editable: boolean;
}

interface AiResult {
  sections: PostmortemSections;
  source: "ai" | "fallback";
  note: string | null;
}

const KEYS = FIELDS.map((field) => field.name);
const pick = (sections: PostmortemSections): PostmortemSections =>
  Object.fromEntries(KEYS.map((key) => [key, sections[key]])) as unknown as PostmortemSections;
const sameText = (a: PostmortemSections, b: PostmortemSections) =>
  KEYS.every((key) => a[key] === b[key]);

export function PostmortemEditor({
  incidentKey,
  initial,
  draft,
  savedBefore,
  initialAiGenerated = false,
  editable,
}: Props) {
  const router = useRouter();
  const [values, setValues] = useState<PostmortemSections>(() => pick(initial));
  const [saved, setSaved] = useState(false);
  // The exact text the AI produced. Saving it unchanged is recorded as AI-generated.
  const [aiBaseline, setAiBaseline] = useState<PostmortemSections | null>(
    initialAiGenerated ? pick(initial) : null,
  );
  const [aiNote, setAiNote] = useState<string | null>(null);
  const isAiText = aiBaseline !== null && sameText(values, aiBaseline);

  const save = useMutation({
    mutationFn: () =>
      fetchJson(`/api/incidents/${incidentKey}/postmortem`, {
        method: "PUT",
        body: JSON.stringify({ ...values, aiGenerated: isAiText }),
      }),
    onSuccess: () => {
      setSaved(true);
      router.refresh();
    },
  });

  const generate = useMutation({
    mutationFn: () =>
      fetchJson<AiResult>(`/api/incidents/${incidentKey}/postmortem/ai`, { method: "POST" }),
    onSuccess: (result) => {
      setValues(pick(result.sections));
      setAiBaseline(result.source === "ai" ? pick(result.sections) : null);
      setAiNote(
        result.source === "ai"
          ? null
          : `${result.note ?? "AI is unavailable."} Loaded the template draft from the timeline instead.`,
      );
      setSaved(false);
    },
  });

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setSaved(false);
        save.mutate();
      }}
    >
      {isAiText && (
        <p className="border-primary/40 bg-primary/10 text-primary rounded-md border px-3 py-2 text-sm">
          <strong>AI draft.</strong> Review and edit it before saving. Nothing is saved until you
          press Save.
        </p>
      )}
      {aiNote && (
        <p role="status" className="text-muted-foreground bg-muted rounded-md px-3 py-2 text-sm">
          {aiNote}
        </p>
      )}
      {!savedBefore && editable && !isAiText && (
        <p className="text-muted-foreground bg-muted rounded-md px-3 py-2 text-sm">
          This is a draft pre-filled from the timeline. Review it and save to create the postmortem.
        </p>
      )}

      {FIELDS.map((field) => (
        <Card key={field.name}>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{field.label}</CardTitle>
            <CardDescription>{field.hint}</CardDescription>
          </CardHeader>
          <CardContent>
            <textarea
              aria-label={field.label}
              rows={field.rows}
              maxLength={8000}
              disabled={!editable}
              value={values[field.name]}
              onChange={(event) => {
                setSaved(false);
                setValues((current) => ({ ...current, [field.name]: event.target.value }));
              }}
              className="border-input w-full resize-y rounded-md border bg-transparent px-3 py-2 text-sm disabled:opacity-70"
            />
          </CardContent>
        </Card>
      ))}

      <div className="flex flex-wrap items-center gap-3">
        {editable && (
          <>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save postmortem"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setValues(draft);
                setSaved(false);
              }}
            >
              <RotateCcw className="size-4" /> Reset to timeline draft
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={generate.isPending}
              onClick={() => {
                if (
                  sameText(values, pick(initial)) ||
                  window.confirm("Replace the current text with a new draft?")
                ) {
                  setAiNote(null);
                  generate.mutate();
                }
              }}
            >
              <Sparkles className="size-4" />
              {generate.isPending ? "Drafting…" : "Generate AI draft"}
            </Button>
          </>
        )}
        {savedBefore && (
          <a
            href={`/api/incidents/${incidentKey}/postmortem/export`}
            className={buttonVariants({ variant: "outline" })}
          >
            <Download className="size-4" /> Export Markdown
          </a>
        )}
        {saved && <span className="text-st-resolved text-sm">Saved.</span>}
        {generate.isError && (
          <p role="alert" className="text-destructive text-sm">
            {generate.error.message}
          </p>
        )}
        {save.isError && (
          <p role="alert" className="text-destructive text-sm">
            {save.error.message}
          </p>
        )}
      </div>
    </form>
  );
}
