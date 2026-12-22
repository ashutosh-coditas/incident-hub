import Link from "next/link";
import { buttonVariants } from "@/shared/ui/button";

export default function StakeholderNotFound() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Incident not found</h1>
      <p className="text-muted-foreground">Check the link, or ask the incident lead for the key.</p>
      <Link href="/dashboard" className={buttonVariants()}>
        Go to the dashboard
      </Link>
    </div>
  );
}
