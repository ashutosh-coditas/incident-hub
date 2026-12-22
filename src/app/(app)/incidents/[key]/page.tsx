import Link from "next/link";
import { notFound } from "next/navigation";
import { SummaryCard } from "@/modules/ai-assist/components/summary-card";
import { ActionsPanel } from "@/modules/actions/components/actions-panel";
import { PeoplePanel } from "@/modules/coordination/components/people-panel";
import { requireUser } from "@/modules/identity";
import { getIncident } from "@/modules/incidents";
import { IncidentActions } from "@/modules/incidents/components/incident-actions";
import { IncidentHeader } from "@/modules/incidents/components/incident-header";
import { TimelineFeed } from "@/modules/timeline/components/timeline-feed";
import { UpdateComposer } from "@/modules/timeline/components/update-composer";
import { AppError } from "@/shared/lib/errors";
import { Badge } from "@/shared/ui/badge";
import { buttonVariants } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";

type Params = Promise<{ key: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { key } = await params;
  return { title: `${key.toUpperCase()} · IncidentHub` };
}

export default async function IncidentPage({ params }: { params: Params }) {
  const user = await requireUser();
  const { key } = await params;

  let data;
  try {
    data = await getIncident(user, key);
  } catch (error) {
    if (error instanceof AppError && error.code === "NOT_FOUND") notFound();
    throw error;
  }
  const { incident, permissions } = data;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <IncidentHeader incident={incident} />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="flex min-w-0 flex-col gap-6">
          {incident.resolutionSummary && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Resolution</CardTitle>
              </CardHeader>
              <CardContent className="text-sm break-words whitespace-pre-wrap">
                {incident.resolutionSummary}
              </CardContent>
            </Card>
          )}

          <IncidentActions incident={incident} permissions={permissions} />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Post to the timeline</CardTitle>
            </CardHeader>
            <CardContent>
              {permissions.post ? (
                <UpdateComposer incidentKey={incident.key} />
              ) : (
                <p className="text-muted-foreground text-sm">
                  {incident.status === "closed"
                    ? "This incident is closed. It accepts no more updates."
                    : "Only participants can post. Ask the commander to add you."}
                </p>
              )}
            </CardContent>
          </Card>

          {permissions.post && <SummaryCard incidentKey={incident.key} />}

          <ActionsPanel
            incidentKey={incident.key}
            currentUserId={user.id}
            canCreate={permissions.createAction}
            lead={permissions.lead}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <TimelineFeed incidentKey={incident.key} />
            </CardContent>
          </Card>
        </div>

        <aside className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Impacted services</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {incident.services.map((service) => (
                <Badge key={service.id} className="border-border bg-muted text-foreground">
                  {service.name}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <PeoplePanel
            incidentKey={incident.key}
            participants={incident.participants}
            currentUserId={user.id}
            canManage={permissions.manageParticipants}
            canJoin={permissions.join}
          />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Postmortem</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              {incident.status === "resolved" || incident.status === "closed" ? (
                <>
                  <p className="text-muted-foreground">
                    {incident.postmortemSkippedReason
                      ? `Skipped: ${incident.postmortemSkippedReason}`
                      : incident.hasPostmortem
                        ? "A postmortem is on file."
                        : "Not written yet. Close needs a postmortem or a skip reason."}
                  </p>
                  <Link
                    href={`/incidents/${incident.key}/postmortem`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    {incident.hasPostmortem && !incident.postmortemSkippedReason
                      ? "View postmortem"
                      : "Write postmortem"}
                  </Link>
                </>
              ) : (
                <p className="text-muted-foreground">Available once the incident is resolved.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Share status</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-sm">
              <p className="text-muted-foreground">
                A read-only, plain-language page for support and management.
              </p>
              <Link
                href={`/stakeholder/${incident.key}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Open stakeholder view
              </Link>
            </CardContent>
          </Card>

          {incident.description && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Details</CardTitle>
              </CardHeader>
              <CardContent className="text-sm break-words whitespace-pre-wrap">
                {incident.description}
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
