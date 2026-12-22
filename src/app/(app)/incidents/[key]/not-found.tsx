import Link from "next/link";
import { buttonVariants } from "@/shared/ui/button";

export default function IncidentNotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Incident not found</h1>
      <p className="text-muted-foreground">It may not exist, or the key is wrong.</p>
      <Link href="/incidents" className={buttonVariants()}>
        Back to incidents
      </Link>
    </div>
  );
}
