import { pgTable, uuid, text, integer, pgPolicy } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { projects } from "./projects";
import { projectMembers } from "./project-members";

// Migrated off org_id onto project_id (FK-only). Its stricter gate is now a
// project_role check joined through project_members, not a flat org_role
// check — company/org membership alone does not grant access to this table.
export const financialRecords = pgTable(
  "financial_records",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    description: text("description").notNull(),
  },
  (table) => [
    pgPolicy("financial_strict_isolation", {
      for: "all",
      using: sql`
        EXISTS (
          SELECT 1 FROM ${projectMembers}
          WHERE ${projectMembers.projectId} = ${table.projectId}
            AND ${projectMembers.userId} = current_setting('request.jwt.claim.sub', true)
            AND ${projectMembers.projectRole} IN ('admin', 'investor')
        )
      `,
    }),
  ]
).enableRLS();
