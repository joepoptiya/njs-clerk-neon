CREATE TYPE "public"."project_status" AS ENUM('prospect', 'in_rehab', 'listed', 'closed');--> statement-breakpoint
CREATE TABLE "companies" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"org_id" text NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "companies" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"name" text NOT NULL,
	"status" "project_status" DEFAULT 'prospect' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "project_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"project_role" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "project_members_project_id_user_id_unique" UNIQUE("project_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "project_properties" (
	"project_id" uuid PRIMARY KEY NOT NULL,
	"street_address" text NOT NULL,
	"city" text NOT NULL,
	"state" text NOT NULL,
	"zip" text NOT NULL,
	"apn_parcel" text,
	"year_built" integer,
	"beds" integer,
	"baths" integer,
	"sqft" integer,
	"property_type" text,
	"hoa_monthly_fee" integer,
	"annual_taxes" integer
);
--> statement-breakpoint
CREATE TABLE "project_valuations" (
	"project_id" uuid PRIMARY KEY NOT NULL,
	"purchase_price" integer,
	"as_is_value" integer,
	"arv" integer,
	"holding_period_months" integer,
	"closing_costs_in" integer,
	"closing_costs_out" integer,
	"default_contingency_rate" real
);
--> statement-breakpoint
CREATE TABLE "project_rehab_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"category" text NOT NULL,
	"item_name" text NOT NULL,
	"estimated_cost" integer NOT NULL,
	"actual_cost" integer
);
--> statement-breakpoint
CREATE TABLE "project_investors" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"investor_name" text NOT NULL,
	"equity_committed" integer NOT NULL,
	"equity_share_percentage" real,
	"preferred_return_rate" real
);
--> statement-breakpoint
CREATE TABLE "project_lenders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"lender_name" text NOT NULL,
	"lender_type" text NOT NULL,
	"loan_amount" integer NOT NULL,
	"interest_rate" real NOT NULL,
	"points_origination" real,
	"term_months" integer,
	"position" integer
);
--> statement-breakpoint
CREATE TABLE "project_analyses" (
	"project_id" uuid PRIMARY KEY NOT NULL,
	"required_funding_total" integer,
	"projected_profit" integer,
	"projected_roi" real,
	"annualized_return" real
);
--> statement-breakpoint
CREATE TABLE "financial_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"project_id" uuid NOT NULL,
	"amount" integer NOT NULL,
	"description" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "financial_records" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_members" ADD CONSTRAINT "project_members_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_properties" ADD CONSTRAINT "project_properties_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_valuations" ADD CONSTRAINT "project_valuations_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_rehab_items" ADD CONSTRAINT "project_rehab_items_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_investors" ADD CONSTRAINT "project_investors_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_lenders" ADD CONSTRAINT "project_lenders_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_analyses" ADD CONSTRAINT "project_analyses_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "financial_records" ADD CONSTRAINT "financial_records_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE POLICY "company_tenant_isolation" ON "companies" AS PERMISSIVE FOR ALL TO public USING (current_setting('request.jwt.claim.org_id', true) = "companies"."org_id");--> statement-breakpoint
CREATE POLICY "financial_strict_isolation" ON "financial_records" AS PERMISSIVE FOR ALL TO public USING (
        EXISTS (
          SELECT 1 FROM "project_members"
          WHERE "project_members"."project_id" = "financial_records"."project_id"
            AND "project_members"."user_id" = current_setting('request.jwt.claim.sub', true)
            AND "project_members"."project_role" IN ('admin', 'investor')
        )
      );