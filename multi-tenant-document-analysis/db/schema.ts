import { pgTable, uuid, text, integer, pgPolicy } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// 1. Project table (for fix and flip)
// export const projects = pgTable("projects", {
//     id: uuid("id").primaryKey().defaultRandom(),
//     orgId: text("org_id").notNull(),    // Stores Clerk's unique org id
//     name: text("name").notNull(),        // e.g. "123 Maple Ave Renovation"
//     address: text("address").notNull(),
// }, (table) => [
//     // RLS Rule: Any logged-in member of this specific org can view or edit this project
//     pgPolicy("project_tenant_isolation", {
//         for: "all",
//         using: sql`current_setting('request.jwt.claim.org_id', true) = ${table.orgId}`,
//     })
// ]);

// 1. Projects table
export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orgId: text("org_id").notNull(),
    name: text("name").notNull(),
    address: text("address").notNull(),
  },
  (table) => [
    pgPolicy("project_tenant_isolation", {
      for: "all",
      using: sql`current_setting('request.jwt.claim.org_id', true) = ${table.orgId}`,
    }),
  ]
).enableRLS();


// 2. Sensitive Financial Records (Plaid Syncs, Budgets, Vendor Bills, etc...)
// export const financialRecords = pgTable("financial_records", {
//     id: uuid("id").primaryKey().defaultRandom(),
//     orgId: text("org_id").notNull(),
//     projectId: uuid("project_id").references(() => projects.id, { onDelete: "cascade" }),
//     amount: integer("amount").notNull(), // Stored in cents to eliminate floating-point calculation errors
//     description: text("description").notNull(), 
// }, (table) => [
//     // RLS Rule: Only users carrying an 'org:admin' or 'org:investor' role claim can touch financial table
//     pgPolicy("financial_strict_isolation", {
//         for: "all",
//         using: sql`
//             (current_setting('request.jwt.claim.org_id', true) = ${table.orgId})
//             AND
//             (current_setting('request.jwt.claim.org_role', true) IN ('org:admin', 'org:investor'))
//         `,
//     })
// ]);

export const financialRecords = pgTable(
  "financial_records",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orgId: text("org_id").notNull(),
    projectId: uuid("project_id").references(() => projects.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    description: text("description").notNull(),
  },
  (table) => [
    pgPolicy("financial_strict_isolation", {
      for: "all",
      using: sql`
        (current_setting('request.jwt.claim.org_id', true) = ${table.orgId})
        AND
        (current_setting('request.jwt.claim.org_role', true) IN ('org:admin', 'org:investor'))
      `,
    }),
  ]
).enableRLS();

