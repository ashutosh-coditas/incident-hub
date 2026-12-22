import { Siren } from "lucide-react";
import type { ReactNode } from "react";
import { BottomNav, SidebarNav, type NavItem } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

interface AppShellProps {
  nav: NavItem[];
  /** Right side of the top bar (user menu etc.), provided by the caller. */
  userMenu?: ReactNode;
  /** Optional primary action in the top bar (e.g. "Declare incident"). */
  action?: ReactNode;
  children: ReactNode;
}

function Brand() {
  return (
    <div className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-md">
        <Siren className="size-4" />
      </span>
      IncidentHub
    </div>
  );
}

export function AppShell({ nav, userMenu, action, children }: AppShellProps) {
  return (
    <div className="flex min-h-screen">
      <aside className="bg-card sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-6 border-r p-4 md:flex">
        <Brand />
        <SidebarNav items={nav} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-background/80 sticky top-0 z-10 flex h-14 items-center justify-between gap-3 border-b px-4 backdrop-blur">
          <div className="md:hidden">
            <Brand />
          </div>
          <div className="hidden md:block" />
          <div className="flex items-center gap-2">
            {action}
            <ThemeToggle />
            {userMenu}
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 md:p-6 md:pb-6">{children}</main>
      </div>

      <BottomNav items={nav} />
    </div>
  );
}
