import { pgTable, uuid, text, integer, real } from "drizzle-orm/pg-core";
import { projects } from "./projects";

// 1:N debt records (hard money / private lenders). FK-only, no own RLS policy.
export const projectLenders = pgTable("project_lenders", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  lenderName: text("lender_name").notNull(),
  lenderType: text("lender_type").notNull(),
  loanAmount: integer("loan_amount").notNull(),
  interestRate: real("interest_rate").notNull(),
  pointsOrigination: real("points_origination"),
  termMonths: integer("term_months"),
  position: integer("position"),
});

// 1:N equity records (investors). FK-only, no own RLS policy.
export const projectInvestors = pgTable("project_investors", {
  id: uuid("id").primaryKey().defaultRandom(),
  projectId: uuid("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  investorName: text("investor_name").notNull(),
  equityCommitted: integer("equity_committed").notNull(),
  equitySharePercentage: real("equity_share_percentage"),
  preferredReturnRate: real("preferred_return_rate"),
});
