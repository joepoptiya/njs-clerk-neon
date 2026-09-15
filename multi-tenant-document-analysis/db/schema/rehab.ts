import { pgTable, uuid, text, integer } from "drizzle-orm/pg-core";
import { projects } from "./projects";

// 1:N itemized renovation tasks. FK-only, no own RLS policy.
export const projectRehabItems = pgTable("project_rehab_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  itemName: text("item_name").notNull(),
  estimatedCost: integer("estimated_cost").notNull(),
  actualCost: integer("actual_cost"),
});
