import { Plus } from "lucide-react";
import Link from "next/link";
import { can, requireUser } from "@/modules/identity";
import { IncidentList } from "@/modules/incidents/components/incident-list";
import { listIncidents, listIncidentsQuerySchema } from "@/modules/incidents";
import { listServices } from "@/modules/services";
import { SEVERITIES } from "@/shared/config/design-tokens";
import { buttonVariants } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Select } from "@/shared/ui/select";
import { Button } from "@/shared/ui/button";

export const metadata = { title: "Incidents · IncidentHub" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function IncidentsPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const raw = await searchParams;
  const flat = Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [key, Array.isArray(value) ? value[0] : value]),
  );
  const parsed = listIncidentsQuerySchema.safeParse(flat);
  const query = parsed.success ? parsed.data : listIncidentsQuerySchema.parse({});

  const [incidents, services] = await Promise.all([listIncidents(query), listServices()]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Incidents</h1>
          <p className="text-muted-foreground">
            {incidents.length} {incidents.length === 1 ? "incident" : "incidents"} shown
          </p>
        </div>
        {can(user.role, "incident.declare") && (
          <Link href="/incidents/new" className={buttonVariants({ size: "lg" })}>
            <Plus className="size-4" /> Declare incident
          </Link>
        )}
      </header>

      <form method="get" className="bg-card grid gap-3 rounded-lg border p-4 sm:grid-cols-4">
        <Input
          name="q"
          defaultValue={query.q ?? ""}
          placeholder="Search title"
          aria-label="Search title"
          className="sm:col-span-4"
        />
        <Select name="status" defaultValue={query.status} aria-label="Status">
          <option value="active">Active</option>
          <option value="all">All</option>
          <option value="investigating">Investigating</option>
          <option value="identified">Identified</option>
          <option value="monitoring">Monitoring</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </Select>
        <Select name="severity" defaultValue={query.severity ?? ""} aria-label="Severity">
          <option value="">Any severity</option>
          {Object.entries(SEVERITIES).map(([value, entry]) => (
            <option key={value} value={value}>
              {entry.label}
            </option>
          ))}
        </Select>
        <Select name="serviceId" defaultValue={query.serviceId ?? ""} aria-label="Service">
          <option value="">Any service</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </Select>
        <Select name="sort" defaultValue={query.sort} aria-label="Sort">
          <option value="severity">Sort: severity</option>
          <option value="newest">Sort: newest</option>
        </Select>
        <div className="flex gap-2 sm:col-span-4">
          <Button type="submit">Apply filters</Button>
          <Link href="/incidents" className={buttonVariants({ variant: "ghost" })}>
            Reset
          </Link>
        </div>
      </form>

      <IncidentList incidents={incidents} />
    </div>
  );
}
