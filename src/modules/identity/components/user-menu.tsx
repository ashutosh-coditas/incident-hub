"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";

interface UserMenuProps {
  name: string;
  role: string;
}

export function UserMenu({ name, role }: UserMenuProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function logout() {
    setPending(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2">
      <div className="hidden text-right leading-tight sm:block">
        <div className="text-sm font-medium">{name}</div>
        <Badge className="border-border bg-muted text-muted-foreground">{role}</Badge>
      </div>
      <Button variant="ghost" size="icon" aria-label="Sign out" disabled={pending} onClick={logout}>
        <LogOut className="size-4" />
      </Button>
    </div>
  );
}
