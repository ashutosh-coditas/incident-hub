import Link from "next/link";
import { buttonVariants } from "@/shared/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-muted-foreground">The page you are looking for does not exist.</p>
      <Link href="/dashboard" className={buttonVariants()}>
        Go to the dashboard
      </Link>
    </main>
  );
}
