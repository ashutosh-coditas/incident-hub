import type { Service } from "@/generated/prisma/client";
import { db } from "@/shared/lib/db";
import { AppError } from "@/shared/lib/errors";
import type { CreateServiceInput, UpdateServiceInput } from "../schemas/service.schema";

export interface ServiceDto {
  id: string;
  name: string;
  owningTeam: string;
  description: string | null;
  archived: boolean;
}

function toDto(service: Service): ServiceDto {
  return {
    id: service.id,
    name: service.name,
    owningTeam: service.owningTeam,
    description: service.description,
    archived: service.archived,
  };
}

/** Active services by default (for pickers); admins can also list archived ones. */
export async function listServices(
  options: { includeArchived?: boolean } = {},
): Promise<ServiceDto[]> {
  const services = await db.service.findMany({
    where: options.includeArchived ? {} : { archived: false },
    orderBy: [{ archived: "asc" }, { name: "asc" }],
  });
  return services.map(toDto);
}

async function assertNameFree(name: string, exceptId?: string) {
  const clash = await db.service.findFirst({
    where: {
      name: { equals: name, mode: "insensitive" },
      ...(exceptId ? { id: { not: exceptId } } : {}),
    },
    select: { id: true },
  });
  if (clash) {
    throw new AppError("CONFLICT", "A service with this name already exists", {
      name: "Name already in use",
    });
  }
}

export async function createService(input: CreateServiceInput): Promise<ServiceDto> {
  await assertNameFree(input.name);
  const service = await db.service.create({
    data: { ...input, description: input.description || null },
  });
  return toDto(service);
}

/** Services used by incidents are archived (hidden from pickers), never deleted. */
export async function updateService(
  serviceId: string,
  input: UpdateServiceInput,
): Promise<ServiceDto> {
  const existing = await db.service.findUnique({ where: { id: serviceId } });
  if (!existing) throw new AppError("NOT_FOUND", "Service not found");
  if (input.name) await assertNameFree(input.name, serviceId);
  const service = await db.service.update({ where: { id: serviceId }, data: input });
  return toDto(service);
}

/** Ids from `ids` that exist and are not archived (used to validate an incident's services). */
export async function findActiveServiceIds(ids: string[]): Promise<string[]> {
  const services = await db.service.findMany({
    where: { id: { in: ids }, archived: false },
    select: { id: true },
  });
  return services.map((service) => service.id);
}
