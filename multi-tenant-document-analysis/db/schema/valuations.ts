import { pgTable, uuid, integer, real } from "drizzle-orm/pg-core";
import { projects } from "./projects";

// 1:1 acquisition & underwriting data. FK-only, no own RLS policy.
// Dollar amounts stored in cents (integer) to avoid floating-point error.
export const projectValuations = pgTable("project_valuations", {
  projectId: uuid("project_id")
    .primaryKey()
    .references(() => projects.id, { onDelete: "cascade" }),
  purchasePrice: integer("purchase_price"),
  asIsValue: integer("as_is_value"),
  arv: integer("arv"),
  holdingPeriodMonths: integer("holding_period_months"),
  closingCostsIn: integer("closing_costs_in"),
  closingCostsOut: integer("closing_costs_out"),
  defaultContingencyRate: real("default_contingency_rate"),
});
