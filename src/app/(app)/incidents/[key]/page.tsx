import { notFound } from "next/navigation";
import { requireUser } from "@/modules/identity";
import { getIncident } from "@/modules/incidents";
import { IncidentActions } from "@/modules/incidents/components/incident-actions";
import { IncidentHeader } from "@/modules/incidents/components/incident-header";
import { TimelineFeed } from "@/modules/timeline/components/timeline-feed";
import { UpdateComposer } from "@/modules/timeline/components/update-composer";
import { AppError } from "@/shared/lib/errors";
import { Badge } from "@/shared/ui/badge";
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

          <Card>
            <CardHeader>
              <CardTitle className="text-base">People</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2 text-sm">
                {incident.participants.map((person) => (
                  <li key={person.userId} className="flex items-center justify-between gap-2">
                    <span className="font-medium">{person.name}</span>
                    <span className="text-muted-foreground text-xs capitalize">{person.role}</span>
                  </li>
                ))}
              </ul>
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
