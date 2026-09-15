# Authorization Model (Org → Company → Project)

Split out of `IMPLEMENTATION_PLAN.md` to keep that file under ~200 lines. This is the
authoritative source for the tenant hierarchy, isolation rules, and schema tasks that
implement it — referenced from `IMPLEMENTATION_PLAN.md` Phase 1.

---

## The hierarchy

The tenant hierarchy is three levels deep, not the flat "org owns projects directly" model earlier drafts of the plan assumed:

```
Org (Clerk-native)
  └── Company (1..n per org)
        └── Project (1..n per company)
              └── users, granted per-project, not inherited from company membership
```

**Three distinct concepts, kept separate on purpose:**
- **Role** — *who*: a scope-qualified label (`admin`, `member`, ...). The same word means different things at different levels — org-admin, company-admin, and project-admin are three different grants, not one flat role string.
- **Claim** — *what context*: identity carried in the session, e.g. `sub` (user id), `org_id`, `org_role`. Only Clerk-native values belong here.
- **Capability** — *what's allowed*: the actual permission check a query or UI element makes (`canViewFinancials`, `canEditRehabScope`), derived from Role + the resource being accessed, not read directly off a token.

**Source of truth: Postgres, not the JWT.** Clerk's session token is the right place for `sub`, `org_id`, and `org_role` — those are Clerk-native, low-cardinality, and Clerk keeps them current. Company membership and project-level grants are **not** put in the token (no `company_id`/`project_ids` claims). Reasons:
1. **Staleness.** Session tokens are cached and only refresh periodically. Revoking a user's access to a project should take effect immediately, not whenever their token happens to refresh.
2. **Unbounded size.** A user could belong to many projects; an array of project IDs baked into every signed request doesn't scale and risks hitting Clerk metadata size limits.
3. **Two sources of truth.** Any claims synced from Postgres into Clerk metadata need a sync job that can lag or fail silently, producing a token that disagrees with the database it was supposedly mirroring.

Instead, `withTenant()` continues to inject only `request.jwt.claim.org_id` / `org_role` (Clerk-native, already correct). Company and project access are enforced by RLS policies that **join** against grants tables live, on every query — never by reading an array out of the token.

## Isolation rule, three levels

- `companies`: carries `org_id` + RLS policy (same shape as `projects` had before) — this is now the only table keyed directly off `org_id`.
- `projects`: carries `company_id` FK into `companies`, **no `org_id` column**. Isolated transitively through `companies`' RLS, one level removed from org — same FK-only principle as before, just one hop deeper.
- `project_members`: the explicit per-project grant table — `project_id` FK, `user_id` (Clerk `sub`), `project_role`. A user does **not** get access to every project in a company just by being a company member; access to a specific project requires a row here. This is the general-purpose grants primitive — the same shape will be reused for the tabled document-access feature (see `DOCUMENT_ANALYSIS_SCOPING.md`) instead of inventing a second grants mechanism.
- All satellite tables under a project (`project_properties`, `project_valuations`, `project_rehab_items`, `project_lenders`, `project_investors`, `project_analyses`) remain FK-only against `project_id` — no `org_id`, no `company_id`, no own RLS policy. Isolation and membership are both enforced upstream, at `companies` and `project_members`.

* **Org (Clerk-native):** `org_id`, `org_role` — top of the hierarchy, no tier above it.
* **Company (`companies`):** `id`, `org_id`, name. Owns the org-level RLS policy.
* **Core Project Hub (`projects`):** `id`, `company_id`, project name, workflow status (`prospect`, `in_rehab`, `listed`, `closed`). No RLS policy of its own — isolation flows from `companies`, and visibility additionally requires a `project_members` grant.
* **Project Membership (`project_members`):** `project_id`, `user_id`, `project_role`. The explicit grant — no row here means no access, even for someone who belongs to the parent company.
* **Physical Specs (`project_properties` 1:1):** Street address, city, state, zip, parcel APN, year built, beds, baths, sqft, property type, taxes, HOA.
* **Underwriting & Valuation (`project_valuations` 1:1):** Purchase price, as-is value, ARV, holding months, purchase/sale closing costs.
* **Rehab Scope (`project_rehab_items` 1:N):** Granular renovation line items, categories (demolition, plumbing, interior), estimated vs. actual costs.
* **Capital Stack - Debt (`project_lenders` 1:N):** Hard money lenders and private lenders (rates, points, terms, lien position).
* **Capital Stack - Equity (`project_investors` 1:N):** Equity partners (capital committed, equity percentage, preferred returns).
* **Financial Engine Aggregates (`project_analyses` 1:1):** Total required funding, projected net profit, ROI, annualized returns.

`financial_records` (already in `db/schema.ts`, currently keyed directly on `org_id`) needs to be migrated onto the same `project_id`-only pattern once Phase 1 lands, with its stricter role check (`org:admin`/`org:investor`) re-expressed as a `project_role` check joined through `project_members` rather than a flat `org_role` check. Tracked as a Phase 1 migration item below, not done yet.

**What's still open, deliberately deferred:**
- Exact `project_role` values and what each can do (capability list) — a first draft, not finalized; expect this to grow as Phase 2-4 features land and need real capability checks.
- Whether company-level roles are Clerk custom permissions or their own Postgres grants table — revisit once `companies` exists and the pattern above is proven at the project level.
- Cross-cutting capability checks in application code (e.g. a shared `can(user, action, resource)` helper) vs. relying on RLS alone to fail closed — RLS is the enforcement backstop either way; an app-layer helper is a UX/DX convenience on top, not a substitute.

---

## Phase 1 schema tasks implementing this model

- [ ] **1.1 Modular Schema Structure (`db/schema/`):**
  - [ ] Create `db/schema/companies.ts`: `companies` (`id` UUID PK, `orgId`, `name`, `createdAt`, `updatedAt`) with the org-level RLS policy. This is now the only table keyed directly on `orgId`.
  - [ ] Create `db/schema/projects.ts`: `projects` (`id` UUID PK, `companyId` FK → `companies.id`, `name`, `status`, `createdAt`, `updatedAt`). **No `orgId` column, no RLS policy** — isolated transitively through `companies`.
  - [ ] Create `db/schema/project-members.ts`: `project_members` (`id` UUID PK, `projectId` FK → `projects.id`, `userId` text — Clerk `sub` — `projectRole`, `createdAt`), unique on (`projectId`, `userId`). The explicit per-project grant: company membership alone does not imply project access.
  - [ ] Create `db/schema/properties.ts`: 1:1 physical specs (`projectId` unique FK → `projects.id`, `streetAddress`, `city`, `state`, `zip`, `apnParcel`, `yearBuilt`, `beds`, `baths`, `sqft`, `propertyType`, `hoaMonthlyFee`, `annualTaxes`). No `orgId`/`companyId`, no RLS policy — isolated transitively via the FK.
  - [ ] Create `db/schema/valuations.ts`: 1:1 acquisition & underwriting data (`projectId` unique FK → `projects.id`, `purchasePrice`, `asIsValue`, `arv`, `holdingPeriodMonths`, `closingCostsIn`, `closingCostsOut`, `defaultContingencyRate`). No `orgId`/`companyId`, no RLS policy.
  - [ ] Create `db/schema/rehab.ts`: 1:N itemized renovation tasks (`id` UUID PK, `projectId` FK → `projects.id`, `category`, `itemName`, `estimatedCost`, `actualCost`). No `orgId`/`companyId`, no RLS policy.
  - [ ] Create `db/schema/financing.ts`: 1:N Debt & Equity records:
    - `project_lenders` (`id`, `projectId` FK → `projects.id`, `lenderName`, `lenderType`, `loanAmount`, `interestRate`, `pointsOrigination`, `termMonths`, `position`). No `orgId`/`companyId`, no RLS policy.
    - `project_investors` (`id`, `projectId` FK → `projects.id`, `investorName`, `equityCommitted`, `equitySharePercentage`, `preferredReturnRate`). No `orgId`/`companyId`, no RLS policy.
  - [ ] Create `db/schema/analyses.ts`: 1:1 engine metrics (`projectId` unique FK → `projects.id`, `requiredFundingTotal`, `projectedProfit`, `projectedRoi`, `annualizedReturn`). No `orgId`/`companyId`, no RLS policy.
  - [ ] Migrate `financial_records` off its current direct `orgId` column onto `projectId` (FK-only, no own RLS policy); re-express its `org:admin`/`org:investor` gate as a `project_role` check joined through `project_members`.
  - [ ] Create `db/schema/index.ts`: Central barrel export uniting all tables, relations, and types.

- [ ] **1.2 Migrations & RLS Verification:**
  - [ ] Update `drizzle.config.ts` to read schema from `./db/schema/index.ts`.
  - [ ] Run `pnpm drizzle-kit generate` and `pnpm drizzle-kit push`.
  - [ ] Verify foreign key cascades (`onDelete: "cascade"`) on every satellite table, and confirm `companies` is the only table with an org-keyed RLS policy.
  - [ ] Write query-layer isolation tests via `withTenant()`, independent of any route-layer `notFound()` guard:
    - Org isolation: as org A, attempt to fetch a `company_id` (and everything under it) belonging to org B — confirm zero rows.
    - Project-membership isolation: as a user who belongs to the parent company but has **no** `project_members` row for a given project, attempt to fetch that project and its satellite rows — confirm zero rows. A flat org-only test would miss this case.

- [ ] **1.3 Isolated Read Queries (`db/queries/`):**
  - [ ] Create `db/queries/companies.ts`:
    - `getCompanies()`: Companies in the active org, for a company switcher.
  - [ ] Create `db/queries/projects.ts`:
    - `getWorkspaceProjects(companyId)`: Lightweight query returning `id`, `name`, and `status` for sidebar navigation — implicitly scoped to projects the current user has a `project_members` grant for, not every project in the company.
    - `getProjectContainer(projectId)`: Fetches core project, property specs, and valuation details via `withTenant()`.
    - `getProjectFinancing(projectId)`: Fetches debt lenders and equity investor lists.
    - `getProjectRehabScope(projectId)`: Fetches categorized renovation line items.
    - `getProjectAnalysis(projectId)`: Fetches aggregate profitability calculations.
