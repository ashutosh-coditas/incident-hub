import { Siren } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/identity";
import { LoginForm } from "@/modules/identity/components/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";

export const metadata = { title: "Sign in · IncidentHub" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="bg-primary text-primary-foreground flex size-12 items-center justify-center rounded-xl">
            <Siren className="size-6" />
          </span>
          <h1 className="text-2xl font-bold tracking-tight">IncidentHub</h1>
          <p className="text-muted-foreground text-sm">
            Coordinate, communicate, track and document incidents.
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>
              Use your IncidentHub account. Demo accounts are in the README.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
