import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/modules/identity";
import { PostmortemEditor } from "@/modules/postmortem/components/postmortem-editor";
import { getPostmortem } from "@/modules/postmortem";
import { AppError } from "@/shared/lib/errors";
import { Card, CardContent } from "@/shared/ui/card";

type Params = Promise<{ key: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { key } = await params;
  return { title: `Postmortem ${key.toUpperCase()} · IncidentHub` };
}

export default async function PostmortemPage({ params }: { params: Params }) {
  const user = await requireUser();
  const { key } = await params;

  let view;
  try {
    view = await getPostmortem(user, key);
  } catch (error) {
    if (error instanceof AppError && error.code === "NOT_FOUND") notFound();
    throw error;
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="space-y-1">
        <Link
          href={`/incidents/${view.incident.key}`}
          className="text-muted-foreground hover:text-foreground text-sm"
        >
          ← {view.incident.key}
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">Postmortem</h1>
        <p className="text-muted-foreground break-words">{view.incident.title}</p>
      </header>

      {view.skippedReason && (
        <Card>
          <CardContent className="pt-6 text-sm">
            The postmortem was skipped when this incident was closed:{" "}
            <span className="font-medium">{view.skippedReason}</span>. You can still write one.
          </CardContent>
        </Card>
      )}

      {!view.available || !view.draft ? (
        <Card>
          <CardContent className="text-muted-foreground py-10 text-center text-sm">
            A postmortem can be written once the incident is resolved.
          </CardContent>
        </Card>
      ) : (
        <PostmortemEditor
          incidentKey={view.incident.key}
          initial={view.saved ?? view.draft}
          draft={view.draft}
          savedBefore={view.saved !== null}
          initialAiGenerated={view.saved?.aiGenerated ?? false}
          editable={view.editable}
        />
      )}
    </div>
  );
}
