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

## 3. Authorization Model (Org → Company → Project)

Full model — hierarchy, Role/Claim/Capability split, why grants live in Postgres not the JWT, isolation rules per table, and the Phase 1 schema tasks that implement it — moved to **`AUTHORIZATION.md`** to keep this file scannable. Read it before touching `db/schema/` in Phase 1.

Short version: `companies` is the only table keyed on `org_id`; `projects` hangs off `company_id` only; `project_members` is an explicit per-project grant table (company membership does **not** imply project access) and doubles as the general-purpose grants primitive the tabled document-access feature will reuse (see `DOCUMENT_ANALYSIS_SCOPING.md`).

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

Full task list (1.1 schema, 1.2 migrations & RLS verification, 1.3 read queries) lives in **`AUTHORIZATION.md`** — it's the same unit of work as the authorization model itself. Work that phase from there; check items off in that file.

---

### Phase 2: Mutation & Business Logic Layer (`server/actions/`)

- [ ] **2.1 Validation Schemas (`lib/validations/`):**
  - [ ] Create `lib/validations/project.ts`: Zod schemas for deal creation (`companyId`, name, street address, city, state, zip, target purchase price).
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
    - `createProject(formData)`: Validates Zod input, runs atomic transaction via `withTenant()` inserting `projects` (under the given `companyId`) + `project_properties` + `project_valuations` + `project_analyses` + a `project_members` row granting the creating user access, and executes `revalidatePath`. The `project_members` insert is not optional — without it the creator loses access to their own new project the moment the transaction commits.
    - `updateProjectStatus(projectId, status)`: Updates project pipeline status (`prospect` -> `in_rehab` -> `listed` -> `closed`).
    - `deleteProject(projectId)`: Deletes the `projects` row via `withTenant()`; child tables (including `project_members`) are removed for free by `onDelete: "cascade"` FKs from 1.1 — no manual per-table delete logic.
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
  - [ ] Confirm cross-org IDOR attack fails: navigating to an unowned `companyId`/`projectId` or mismatched `orgId` yields a 404 via Postgres RLS and route gateway.
  - [ ] Confirm cross-project IDOR *within the same org*: a user who belongs to the org (and even the parent company) but has no `project_members` grant for a specific project cannot view or mutate it. This is the case the original org-only model couldn't express and must be explicitly tested now that access is a per-project grant, not inherited membership.
  - [ ] Verify Server Actions reject any mutation attempt where the acting user has no `project_members` row for the target project's `projectId`, not just an `orgId` match.

- [ ] **5.2 Responsive Layout Verification:**
  - [ ] Confirm desktop maintains sticky 236px sidebar and content canvas scrolls horizontally below 1180px without collapsing data columns.
  - [ ] Confirm mobile viewports (down to 320px) open the navigation drawer cleanly and pin the topbar without horizontal body drift.

- [ ] **5.3 Build & Type Verification:**
  - [ ] Execute `pnpm build` and verify clean compilation with zero TypeScript errors or Turbopack routing warnings.
