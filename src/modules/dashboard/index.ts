// Public API of the dashboard module. Other modules import only from here.
export { getDashboard } from "./service/dashboard.service";
export type { DashboardData } from "./service/dashboard.service";
export { buildCounters, sortActive, sortRecentlyResolved } from "./domain/dashboard";
export type { Counters } from "./domain/dashboard";
