import { notFound } from "next/navigation";
import { requireUser } from "@/modules/identity";
import { getStakeholderView } from "@/modules/stakeholder";
import { StakeholderPage } from "@/modules/stakeholder/components/stakeholder-page";
import { AppError } from "@/shared/lib/errors";

type Params = Promise<{ key: string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { key } = await params;
  return { title: `Status ${key.toUpperCase()} · IncidentHub` };
}

export default async function StakeholderRoute({ params }: { params: Params }) {
  const user = await requireUser();
  const { key } = await params;

  let view;
  try {
    view = await getStakeholderView(user, key);
  } catch (error) {
    if (error instanceof AppError && error.code === "NOT_FOUND") notFound();
    throw error;
  }
  return <StakeholderPage view={view} />;
}
