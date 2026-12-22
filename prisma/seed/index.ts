/* Demo seed (idempotent). Run with `pnpm db:seed`.
 * Demo accounts (password for all: Demo1234!):
 *   admin@example.com, commander@example.com, responder@example.com, viewer@example.com
 * Demo incidents are added only when the incidents table is empty (see demo-incidents.ts).
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../../src/generated/prisma/client";
import { seedDemoIncidents } from "./demo-incidents";

const DEMO_PASSWORD = "Demo1234!";

const users = [
  { name: "Alex Admin", email: "admin@example.com", role: "admin" },
  { name: "Casey Commander", email: "commander@example.com", role: "member" },
  { name: "Riley Responder", email: "responder@example.com", role: "member" },
  { name: "Vic Viewer", email: "viewer@example.com", role: "viewer" },
] as const;

const services = [
  { name: "API Gateway", owningTeam: "Platform", description: "Public edge and routing" },
  { name: "Auth Service", owningTeam: "Identity", description: "Login, sessions and tokens" },
  { name: "Payments", owningTeam: "Payments", description: "Checkout and billing" },
  { name: "Search", owningTeam: "Discovery", description: "Search and indexing" },
  { name: "Notifications", owningTeam: "Messaging", description: "Email, SMS and push" },
  { name: "Data Pipeline", owningTeam: "Data", description: "Ingestion and analytics jobs" },
];

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

  try {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

    for (const user of users) {
      await db.user.upsert({
        where: { email: user.email },
        update: { name: user.name, role: user.role, active: true },
        create: { ...user, passwordHash },
      });
    }

    for (const service of services) {
      await db.service.upsert({
        where: { name: service.name },
        update: { owningTeam: service.owningTeam, description: service.description },
        create: service,
      });
    }

    const incidents = await seedDemoIncidents(db);
    console.log(
      `Seeded ${users.length} users and ${services.length} services` +
        (incidents
          ? ` and ${incidents} demo incidents.`
          : " (incidents already exist, left untouched)."),
    );
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
