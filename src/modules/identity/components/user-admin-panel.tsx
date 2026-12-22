"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Input } from "@/shared/ui/input";
import { Select } from "@/shared/ui/select";
import { createUserSchema, type CreateUserInput } from "../schemas/user.schema";
import type { PublicUser } from "../service/user.service";

const ROLES = ["admin", "member", "viewer"] as const;

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(body?.error?.message ?? "Request failed");
  return body as T;
}

function CreateUserForm() {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.input<typeof createUserSchema>, unknown, CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { role: "member" },
  });

  const create = useMutation({
    mutationFn: (values: CreateUserInput) =>
      request("/api/users", { method: "POST", body: JSON.stringify(values) }),
    onSuccess: () => {
      reset({ name: "", email: "", password: "", role: "member" });
      return queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add user</CardTitle>
        <CardDescription>Create an account and choose its role.</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit((values) => create.mutate(values))}
          className="grid gap-3 sm:grid-cols-2"
          noValidate
        >
          <div className="flex flex-col gap-1">
            <Input placeholder="Full name" aria-label="Full name" {...register("name")} />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          <div className="flex flex-col gap-1">
            <Input placeholder="Email" type="email" aria-label="Email" {...register("email")} />
            {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
          </div>
          <div className="flex flex-col gap-1">
            <Input
              placeholder="Temporary password (min 8)"
              type="password"
              aria-label="Temporary password"
              autoComplete="new-password"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-destructive text-sm">{errors.password.message}</p>
            )}
          </div>
          <Select aria-label="Role" {...register("role")}>
            {ROLES.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </Select>
          <div className="flex items-center gap-3 sm:col-span-2">
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Adding..." : "Add user"}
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

export function UserAdminPanel({ currentUserId }: { currentUserId: string }) {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["users"],
    queryFn: () => request<{ users: PublicUser[] }>("/api/users"),
  });

  const update = useMutation({
    mutationFn: ({ id, ...patch }: { id: string } & Partial<Pick<PublicUser, "role" | "active">>) =>
      request(`/api/users/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });

  return (
    <div className="flex flex-col gap-6">
      <CreateUserForm />

      <Card>
        <CardHeader>
          <CardTitle>Users</CardTitle>
          <CardDescription>
            Change roles or deactivate accounts. History is preserved.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {update.isError && (
            <p role="alert" className="text-destructive mb-3 text-sm">
              {update.error.message}
            </p>
          )}
          {isLoading && <p className="text-muted-foreground text-sm">Loading users...</p>}
          {isError && <p className="text-destructive text-sm">Could not load users.</p>}
          <ul className="divide-y">
            {data?.users.map((user) => {
              const isSelf = user.id === currentUserId;
              return (
                <li
                  key={user.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-medium">
                      {user.name}
                      {isSelf && (
                        <Badge className="border-border bg-muted text-muted-foreground">you</Badge>
                      )}
                      {!user.active && (
                        <Badge className="border-border bg-muted text-muted-foreground">
                          inactive
                        </Badge>
                      )}
                    </div>
                    <div className="text-muted-foreground truncate text-sm">{user.email}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select
                      aria-label={`Role for ${user.name}`}
                      className="h-8 w-28"
                      value={user.role}
                      disabled={isSelf || update.isPending}
                      onChange={(event) =>
                        update.mutate({
                          id: user.id,
                          role: event.target.value as PublicUser["role"],
                        })
                      }
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </Select>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSelf || update.isPending}
                      onClick={() => update.mutate({ id: user.id, active: !user.active })}
                    >
                      {user.active ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
