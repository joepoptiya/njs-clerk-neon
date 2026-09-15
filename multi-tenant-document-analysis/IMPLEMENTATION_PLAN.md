# FlipPositive Multi-Tenant SaaS: Development Roadmap & Claude Code Execution Guide

This document captures the current architecture, verified milestones, design rules, and step-by-step implementation tasks for building **FlipPositive V1**.

---

## 1. Project Context & Current Stack

* **Framework:** Next.js 16.3+ (App Router, Turbopack, React 19)
* **Edge & Auth Proxy:** `proxy.ts` (Network Boundary Routing) using Clerk Core SDK
* **Authentication:** Clerk (`@clerk/nextjs` with custom multi-tenant URL routing `/dashboard/[orgId]`)
* **Database & ORM:** Neon Serverless PostgreSQL with Drizzle ORM (`@neondatabase/serverless`, `drizzle-orm/neon-http`)
* **Tenant Isolation:** Postgres Row-Level Security (RLS) driven by dynamic claims via `withTenant()` transaction wrapper
* **Styling & System Design:** Tailwind CSS v4, shadcn/ui primitives, and `next-themes`
* **Color System:** Dark-first palette (`#0B1220` background, `#0F1A2E` surfaces, `#101B2F` cards, `#F5910E` accent)
* **Typography:** Barlow Semi Condensed (headers/addresses), Barlow (body/labels), JetBrains Mono (financials/dates/IDs)

---

## 2. Completed Milestones (Verified Checkpoint)

1. **Edge Auth & Tenant Routing Guardrails:**
   * Dynamic tenant route group `app/(dashboard)/dashboard/[orgId]` verified.
   * Gateway checks `auth().orgId === params.orgId` and triggers `notFound()` (HTTP 404) on route tampering.
   * Unassigned/orgless users route to `/dashboard/select-org` rendering `<OrganizationList />`.
2. **Neon RLS & Scoped Transactions (`db/index.ts`):**
   * Configured `withTenant<T>()` with defensive guardrail: throws immediately if `session?.orgId` is missing, injects `request.jwt.claim.org_id` and `request.jwt.claim.org_role` into Postgres session memory.
3. **Responsive Shell & Theme Architecture:**
   * `components/dashboard-shell.tsx`: Pinned collapsible sidebar on desktop (236px), slide-over drawer with hamburger trigger on mobile.
   * Public landing (`app/page.tsx`) fluidly responsive (320px+); dashboard content canvas scrollable with a 1180px minimum width floor.
   * Clean separation between Server Component page (`[orgId]/overview/page.tsx`) and presentation (`components/overview-content.tsx`).

---

## 3. Product Anatomy (The "Project as a Container" Model)

A project represents a fix-and-flip property deal. The root `projects` record is a lightweight container hub to avoid bloated single-table queries. Satellite tables link via `project_id` (foreign key with `cascade` delete).

**Isolation rule:** only `projects` carries `org_id` and an RLS policy. Every satellite table below is tenant-isolated *transitively* — through its `project_id` foreign key into `projects`, not through its own `org_id` column or policy. Do not add `org_id` to satellite tables; a second copy of the tenant key is one more place to forget a policy or let it drift, and it isn't needed once the FK join is enforced by `projects`' own RLS.

* **Core Project Hub (`projects`):** ID, `org_id`, project name, workflow status (`prospect`, `in_rehab`, `listed`, `closed`). Owns the only tenant RLS policy in this group.
* **Physical Specs (`project_properties` 1:1):** Street address, city, state, zip, parcel APN, year built, beds, baths, sqft, property type, taxes, HOA.
* **Underwriting & Valuation (`project_valuations` 1:1):** Purchase price, as-is value, ARV, holding months, purchase/sale closing costs.
* **Rehab Scope (`project_rehab_items` 1:N):** Granular renovation line items, categories (demolition, plumbing, interior), estimated vs. actual costs.
* **Capital Stack - Debt (`project_lenders` 1:N):** Hard money lenders and private lenders (rates, points, terms, lien position).
* **Capital Stack - Equity (`project_investors` 1:N):** Equity partners (capital committed, equity percentage, preferred returns).
* **Financial Engine Aggregates (`project_analyses` 1:1):** Total required funding, projected net profit, ROI, annualized returns.

`financial_records` (already in `db/schema.ts`) is the one exception: it carries its own `org_id` and role-gated policy (`org:admin`/`org:investor` only), because it needs a stricter access rule than a plain project-membership check. Any future table with an access rule tighter than "same org as the project" should follow that pattern instead of the FK-only one above; everything else should default to FK-only.

---

## 4. Master-Detail Workspace Routing

The investor workspace uses a master-detail split layout:
* **Left Navigation Rail (`components/workspace/project-nav.tsx`):** Lists all active projects for the organization via `getWorkspaceProjects()`.
* **Right Pane (`[projectId]/page.tsx`):** Detailed tabbed workspace for the active property deal.

All of the above (`getWorkspaceProjects()` included) must query through `withTenant()` in `db/index.ts` — there is no bare `db` export to fall back to, so this is compiler-enforced, not a convention to remember.

```text
app/(dashboard)/dashboard/[orgId]/
├── overview/
│   └── page.tsx
└── projects/
    ├── layout.tsx                # Master layout: renders project list in sidebar
    ├── page.tsx                  # Empty state: "Select a project to view workspace"
    └── [projectId]/
        └── page.tsx              # Detail view: Property tabs, financials, rehab, capital stack
```

---

### Phase 1: Database & Data Access Layer (`db/`)

- [ ] **1.1 Modular Schema Structure (`db/schema/`):**
  - [ ] Create `db/schema/projects.ts`: Project container record (`id` UUID PK, `orgId`, `name`, `status`, `createdAt`, `updatedAt`) with `project_tenant_isolation` RLS policy.
  - [ ] Create `db/schema/properties.ts`: 1:1 physical specs (`projectId` unique FK, `orgId`, `streetAddress`, `city`, `state`, `zip`, `apnParcel`, `yearBuilt`, `beds`, `baths`, `sqft`, `propertyType`, `hoaMonthlyFee`, `annualTaxes`) with RLS policy.
  - [ ] Create `db/schema/valuations.ts`: 1:1 acquisition & underwriting data (`projectId` unique FK, `orgId`, `purchasePrice`, `asIsValue`, `arv`, `holdingPeriodMonths`, `closingCostsIn`, `closingCostsOut`, `defaultContingencyRate`) with RLS policy.
  - [ ] Create `db/schema/rehab.ts`: 1:N itemized renovation tasks (`id` UUID PK, `projectId` FK, `orgId`, `category`, `itemName`, `estimatedCost`, `actualCost`) with RLS policy.
  - [ ] Create `db/schema/financing.ts`: 1:N Debt & Equity records:
    - `project_lenders` (`id`, `projectId`, `orgId`, `lenderName`, `lenderType`, `loanAmount`, `interestRate`, `pointsOrigination`, `termMonths`, `position`) with RLS policy.
    - `project_investors` (`id`, `projectId`, `orgId`, `investorName`, `equityCommitted`, `equitySharePercentage`, `preferredReturnRate`) with RLS policy.
  - [ ] Create `db/schema/analyses.ts`: 1:1 engine metrics (`projectId` unique FK, `orgId`, `requiredFundingTotal`, `projectedProfit`, `projectedRoi`, `annualizedReturn`) with RLS policy.
  - [ ] Create `db/schema/index.ts`: Central barrel export uniting all tables, relations, and types.

- [ ] **1.2 Migrations & RLS Verification:**
  - [ ] Update `drizzle.config.ts` to read schema from `./db/schema/index.ts`.
  - [ ] Run `pnpm drizzle-kit generate` and `pnpm drizzle-kit push`.
  - [ ] Verify foreign key cascades (`onDelete: "cascade"`) and RLS table enablement across all tables.

- [ ] **1.3 Isolated Read Queries (`db/queries/`):**
  - [ ] Create `db/queries/projects.ts`:
    - `getWorkspaceProjects()`: Lightweight query returning `id`, `name`, and `status` for sidebar navigation.
    - `getProjectContainer(projectId)`: Fetches core project, property specs, and valuation details via `withTenant()`.
    - `getProjectFinancing(projectId)`: Fetches debt lenders and equity investor lists.
    - `getProjectRehabScope(projectId)`: Fetches categorized renovation line items.
    - `getProjectAnalysis(projectId)`: Fetches aggregate profitability calculations.

---

### Phase 2: Mutation & Business Logic Layer (`server/actions/`)

- [ ] **2.1 Validation Schemas (`lib/validations/`):**
  - [ ] Create `lib/validations/project.ts`: Zod schemas for deal creation (name, street address, city, state, zip, target purchase price).
  - [ ] Create `lib/validations/property.ts`: Zod schema for updating beds, baths, sqft, taxes, and parcel ID.
  - [ ] Create `lib/validations/financing.ts`: Zod schemas for adding/editing lenders and equity investors.
  - [ ] Create `lib/validations/rehab.ts`: Zod schema for adding and toggling itemized scope entries.

- [ ] **2.2 Real Estate Calculation Engine (`lib/calculations/`):**
  - [ ] Create `lib/calculations/profitability.ts`: Pure mathematical utility to compute:
    - Total project cost = Purchase price + Rehab total + Contingency + In/Out closing costs.
    - Holding interest cost = Sum of monthly payments across active debt lenders * holding period.
    - Required funding = Total capital needed minus senior debt proceeds.
    - Net projected profit = ARV - Total costs.
    - Projected ROI & Cash-on-Cash Return.

- [ ] **2.3 Server Actions (`server/actions/`):**
  - [ ] Create `server/actions/projects.ts`:
    - `createProject(formData)`: Validates Zod input, runs atomic transaction via `withTenant()` inserting `projects` + `project_properties` + `project_valuations` + `project_analyses`, and executes `revalidatePath`.
    - `updateProjectStatus(projectId, status)`: Updates project pipeline status (`prospect` -> `in_rehab` -> `listed` -> `closed`).
    - `deleteProject(projectId)`: Cascades deletion across all child tables.
  - [ ] Create `server/actions/rehab.ts`: `addRehabItem`, `updateRehabItem`, `deleteRehabItem` with automatic recalculation of rehab totals.
  - [ ] Create `server/actions/financing.ts`: `addLenderRecord`, `deleteLenderRecord`, `addInvestorRecord`, `deleteInvestorRecord`.

---

### Phase 3: Workspace Navigation & Master-Detail Layout

- [ ] **3.1 Workspace Routing:**
  - [ ] Create `app/(dashboard)/dashboard/[orgId]/projects/layout.tsx`: Layout component executing `getWorkspaceProjects()` and rendering the two-column shell.
  - [ ] Create `app/(dashboard)/dashboard/[orgId]/projects/page.tsx`: Right pane fallback view when no deal is selected ("Select a deal or create a new project").
  - [ ] Create `app/(dashboard)/dashboard/[orgId]/projects/[projectId]/page.tsx`: Right pane deal view fetching active deal container and mounting tabs.

- [ ] **3.2 Master Navigation Rail (`components/workspace/project-nav.tsx`):**
  - [ ] Render interactive list of deals with address, name, and pipeline status pill badge.
  - [ ] Highlight active route using `usePathname()` matching `params.projectId`.
  - [ ] Embed "Add Project" action button at the top/bottom of the deal rail.
  - [ ] Wire `<ProjectNav />` into the sidebar slot inside `components/dashboard-shell.tsx`.

- [ ] **3.3 Deal Creation Dialog (`components/workspace/create-project-dialog.tsx`):**
  - [ ] Accessible modal dialog using shadcn/ui Dialog, Form, Input, and Button components.
  - [ ] Server action form binding with live validation feedback and automatic redirect to `/dashboard/[orgId]/projects/[newProjectId]` on completion.

---

### Phase 4: Deal Detail Workspace (Right Pane Panels)

- [ ] **4.1 Workspace Tabs Shell (`components/workspace/deal-workspace.tsx`):**
  - [ ] Deal header displaying property title, address, status dropdown selector, and key KPI summary cards (Purchase, ARV, Rehab, Net Profit).
  - [ ] Tabbed interface switching between:
    1. Property Specs & Valuation
    2. Rehab Scope & Cost Estimator
    3. Capital Stack & Financing (Debt + Equity)
    4. Profitability & Underwriting Summary

- [ ] **4.2 Property Specs & Valuation Panel (`components/workspace/tabs/property-specs-tab.tsx`):**
  - [ ] Editable form cards for physical specifications (beds, baths, sqft, parcel APN, taxes, HOA).
  - [ ] Valuation inputs: Purchase price, ARV, holding months, closing fees.

- [ ] **4.3 Rehab Scope Estimator Panel (`components/workspace/tabs/rehab-scope-tab.tsx`):**
  - [ ] Category-grouped line items (Demolition, Framing, Plumbing, Electrical, Finishes).
  - [ ] Inline row addition with live estimated vs. actual cost calculation.
  - [ ] Contingency buffer rate calculator (default 10%).

- [ ] **4.4 Capital Stack & Financing Panel (`components/workspace/tabs/capital-stack-tab.tsx`):**
  - [ ] Senior Debt card: Hard money and private lender records (loan amount, interest rate, origination points, monthly holding cost).
  - [ ] Equity Partners card: Investor capital commitments, equity share percentages, and preferred return rates.
  - [ ] Gap analysis indicator showing total required funding versus committed capital.

- [ ] **4.5 Profitability & Returns Summary (`components/workspace/tabs/profitability-tab.tsx`):**
  - [ ] Comprehensive pro-forma statement breaking down acquisition, total rehab, financing holding costs, and sales disposition fees.
  - [ ] Summary metric badges styled with JetBrains Mono: Projected Net Profit, ROI, and Annualized Return.

---

### Phase 5: Verification, Security & Production Hardening

- [ ] **5.1 Multi-Tenant Isolation Security Audit:**
  - [ ] Confirm cross-tenant IDOR attack fails: navigating to an unowned `projectId` or mismatched `orgId` yields a 404 via Postgres RLS and route gateway[span_0](start_span)[span_0](end_span).
  - [ ] Verify Server Actions reject any mutation attempt where `auth().orgId` does not match the target record's `orgId`[span_1](start_span)[span_1](end_span).

- [ ] **5.2 Responsive Layout Verification:**
  - [ ] Confirm desktop maintains sticky 236px sidebar and content canvas scrolls horizontally below 1180px without collapsing data columns[span_2](start_span)[span_2](end_span).
  - [ ] Confirm mobile viewports (down to 320px) open the navigation drawer cleanly and pin the topbar without horizontal body drift[span_3](start_span)[span_3](end_span).

- [ ] **5.3 Build & Type Verification:**
  - [ ] Execute `pnpm build` and verify clean compilation with zero TypeScript errors or Turbopack routing warnings[span_4](start_span)[span_4](end_span).
