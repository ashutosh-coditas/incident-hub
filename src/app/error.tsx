"use client";

import { Button } from "@/shared/ui/button";

/** Last-resort error screen. The message is generic on purpose: details stay in the server log. */
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="text-muted-foreground">
        The page could not be loaded. Try again; if it keeps happening, tell the incident lead.
      </p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
