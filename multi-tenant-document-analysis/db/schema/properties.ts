import { pgTable, uuid, text, integer } from "drizzle-orm/pg-core";
import { projects } from "./projects";

// 1:1 physical specs. FK-only, no org_id/company_id, no own RLS policy —
// isolated transitively via project_id.
export const projectProperties = pgTable("project_properties", {
  projectId: uuid("project_id")
    .primaryKey()
    .references(() => projects.id, { onDelete: "cascade" }),
  streetAddress: text("street_address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zip: text("zip").notNull(),
  apnParcel: text("apn_parcel"),
  yearBuilt: integer("year_built"),
  beds: integer("beds"),
  baths: integer("baths"),
  sqft: integer("sqft"),
  propertyType: text("property_type"),
  hoaMonthlyFee: integer("hoa_monthly_fee"),
  annualTaxes: integer("annual_taxes"),
});
