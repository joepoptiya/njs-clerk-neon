import { pgTable, uuid, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { companies } from "./companies";

export const projectStatusEnum = pgEnum("project_status", [
  "prospect",
  "in_rehab",
  "listed",
  "closed",
]);

// No org_id column, no RLS policy of its own — isolated transitively through
// companies' RLS. Visibility additionally requires a project_members grant.
export const projects = pgTable("projects", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyId: uuid("company_id")
    .notNull()
    .references(() => companies.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  status: projectStatusEnum("status").notNull().default("prospect"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
