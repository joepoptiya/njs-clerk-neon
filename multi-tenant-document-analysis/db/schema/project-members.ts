import { pgTable, uuid, text, timestamp, unique } from "drizzle-orm/pg-core";
import { projects } from "./projects";

// Explicit per-project grant: company membership alone does not imply
// project access — a row here is required. Reused as the general-purpose
// grants primitive for the document-access feature (DOCUMENT_ANALYSIS_SCOPING.md).
export const projectMembers = pgTable(
  "project_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(), // Clerk sub
    projectRole: text("project_role").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [unique().on(table.projectId, table.userId)]
);
