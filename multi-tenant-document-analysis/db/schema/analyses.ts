import { pgTable, uuid, integer, real } from "drizzle-orm/pg-core";
import { projects } from "./projects";

// 1:1 engine metrics (computed aggregates). FK-only, no own RLS policy.
export const projectAnalyses = pgTable("project_analyses", {
  projectId: uuid("project_id")
    .primaryKey()
    .references(() => projects.id, { onDelete: "cascade" }),
  requiredFundingTotal: integer("required_funding_total"),
  projectedProfit: integer("projected_profit"),
  projectedRoi: real("projected_roi"),
  annualizedReturn: real("annualized_return"),
});
