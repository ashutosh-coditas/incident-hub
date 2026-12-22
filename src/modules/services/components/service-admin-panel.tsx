"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { fetchJson } from "@/shared/lib/fetch-json";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { createServiceSchema, type CreateServiceInput } from "../schemas/service.schema";
import type { ServiceDto } from "../service/service.service";

function CreateServiceForm() {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateServiceInput>({ resolver: zodResolver(createServiceSchema) });

  const create = useMutation({
    mutationFn: (values: CreateServiceInput) =>
      fetchJson("/api/services", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: () => {
      reset({ name: "", owningTeam: "", description: "" });
      return queryClient.invalidateQueries({ queryKey: ["services"] });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add service</CardTitle>
        <CardDescription>
          Services can be picked as impacted when declaring an incident.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit((values) => create.mutate(values))}
          className="grid gap-3 sm:grid-cols-2"
          noValidate
        >
          <div className="flex flex-col gap-1">
            <Input placeholder="Service name" aria-label="Service name" {...register("name")} />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          <div className="flex flex-col gap-1">
            <Input placeholder="Owning team" aria-label="Owning team" {...register("owningTeam")} />
            {errors.owningTeam && (
              <p className="text-destructive text-sm">{errors.owningTeam.message}</p>
            )}
          </div>
          <Input
            className="sm:col-span-2"
            placeholder="Description (optional)"
            aria-label="Description"
            {...register("description")}
          />
          <div className="flex items-center gap-3 sm:col-span-2">
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Adding..." : "Add service"}
            </Button>
            {create.isError && (
              <p role="alert" className="text-destructive text-sm">
                {create.error.message}
              </p>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function ServiceAdminPanel() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["services", "all"],
    queryFn: () => fetchJson<{ services: ServiceDto[] }>("/api/services?includeArchived=true"),
  });

  const toggleArchive = useMutation({
    mutationFn: ({ id, archived }: { id: string; archived: boolean }) =>
      fetchJson(`/api/services/${id}`, { method: "PATCH", body: JSON.stringify({ archived }) }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["services"] }),
  });

  return (
    <div className="flex flex-col gap-6">
      <CreateServiceForm />
      <Card>
        <CardHeader>
          <CardTitle>Services</CardTitle>
          <CardDescription>
            Archived services are hidden from pickers; incident history is kept.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && <p className="text-muted-foreground text-sm">Loading services...</p>}
          {isError && <p className="text-destructive text-sm">Could not load services.</p>}
          {toggleArchive.isError && (
            <p role="alert" className="text-destructive mb-3 text-sm">
              {toggleArchive.error.message}
            </p>
          )}
          <ul className="divide-y">
            {data?.services.map((service) => (
              <li
                key={service.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-medium">
                    {service.name}
                    {service.archived && (
                      <Badge className="border-border bg-muted text-muted-foreground">
                        archived
                      </Badge>
                    )}
                  </div>
                  <div className="text-muted-foreground text-sm">
                    {service.owningTeam}
                    {service.description ? ` · ${service.description}` : ""}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={toggleArchive.isPending}
                  onClick={() =>
                    toggleArchive.mutate({ id: service.id, archived: !service.archived })
                  }
                >
                  {service.archived ? "Restore" : "Archive"}
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
