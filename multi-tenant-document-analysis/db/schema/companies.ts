import { pgTable, uuid, text, timestamp, pgPolicy } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// Only table keyed directly on org_id — projects and everything below are
// isolated transitively through this table's RLS policy.
export const companies = pgTable(
  "companies",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orgId: text("org_id").notNull(),
    name: text("name").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (table) => [
    pgPolicy("company_tenant_isolation", {
      for: "all",
      using: sql`current_setting('request.jwt.claim.org_id', true) = ${table.orgId}`,
    }),
  ]
).enableRLS();
