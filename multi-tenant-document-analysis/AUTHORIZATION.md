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

- [x] **1.1 Modular Schema Structure (`db/schema/`):**
  - [x] Create `db/schema/companies.ts`: `companies` (`id` UUID PK, `orgId`, `name`, `createdAt`, `updatedAt`) with the org-level RLS policy. This is now the only table keyed directly on `orgId`.
  - [x] Create `db/schema/projects.ts`: `projects` (`id` UUID PK, `companyId` FK → `companies.id`, `name`, `status`, `createdAt`, `updatedAt`). **No `orgId` column, no RLS policy** — isolated transitively through `companies`.
  - [x] Create `db/schema/project-members.ts`: `project_members` (`id` UUID PK, `projectId` FK → `projects.id`, `userId` text — Clerk `sub` — `projectRole`, `createdAt`), unique on (`projectId`, `userId`). The explicit per-project grant: company membership alone does not imply project access.
  - [x] Create `db/schema/properties.ts`: 1:1 physical specs (`projectId` unique FK → `projects.id`, `streetAddress`, `city`, `state`, `zip`, `apnParcel`, `yearBuilt`, `beds`, `baths`, `sqft`, `propertyType`, `hoaMonthlyFee`, `annualTaxes`). No `orgId`/`companyId`, no RLS policy — isolated transitively via the FK.
  - [x] Create `db/schema/valuations.ts`: 1:1 acquisition & underwriting data (`projectId` unique FK → `projects.id`, `purchasePrice`, `asIsValue`, `arv`, `holdingPeriodMonths`, `closingCostsIn`, `closingCostsOut`, `defaultContingencyRate`). No `orgId`/`companyId`, no RLS policy.
  - [x] Create `db/schema/rehab.ts`: 1:N itemized renovation tasks (`id` UUID PK, `projectId` FK → `projects.id`, `category`, `itemName`, `estimatedCost`, `actualCost`). No `orgId`/`companyId`, no RLS policy.
  - [x] Create `db/schema/financing.ts`: 1:N Debt & Equity records:
    - `project_lenders` (`id`, `projectId` FK → `projects.id`, `lenderName`, `lenderType`, `loanAmount`, `interestRate`, `pointsOrigination`, `termMonths`, `position`). No `orgId`/`companyId`, no RLS policy.
    - `project_investors` (`id`, `projectId` FK → `projects.id`, `investorName`, `equityCommitted`, `equitySharePercentage`, `preferredReturnRate`). No `orgId`/`companyId`, no RLS policy.
  - [x] Create `db/schema/analyses.ts`: 1:1 engine metrics (`projectId` unique FK → `projects.id`, `requiredFundingTotal`, `projectedProfit`, `projectedRoi`, `annualizedReturn`). No `orgId`/`companyId`, no RLS policy.
  - [x] Migrate `financial_records` off its current direct `orgId` column onto `projectId` (FK-only, no own RLS policy); re-express its `org:admin`/`org:investor` gate as a `project_role` check joined through `project_members`.
  - [x] Create `db/schema/index.ts`: Central barrel export uniting all tables, relations, and types.

- [x] **1.2 Migrations & RLS Verification:**
  - [x] Update `drizzle.config.ts` to read schema from `./db/schema/index.ts`.
  - [x] Run `pnpm drizzle-kit generate` and `pnpm drizzle-kit push`.
  - [x] Verify foreign key cascades (`onDelete: "cascade"`) on every satellite table, and confirm `companies` is the only table with an org-keyed RLS policy (except `financial_records`, which per above has its own stricter policy — everything else FK-only).
  - [x] Write query-layer isolation tests via `withTenant()`, independent of any route-layer `notFound()` guard (`db/scripts/verify-isolation.ts`):
    - Org isolation: as org A, attempt to fetch a `company_id` (and everything under it) belonging to org B — confirm zero rows.
    - Project-membership isolation: as a user who belongs to the parent company but has **no** `project_members` row for a given project, attempt to fetch that project and its satellite rows — confirm zero rows. A flat org-only test would miss this case.
  - [x] **BLOCKER (resolved):** `DATABASE_URL` connected as `neondb_owner`, which has `BYPASSRLS` (Postgres table/role owners skip RLS by default). Created a separate `app_user` role (`NOBYPASSRLS`, `GRANT SELECT/INSERT/UPDATE/DELETE` on all tables, no ownership) and repointed `DATABASE_URL` at it. `neondb_owner` is kept as `DATABASE_URL_MIGRATIONS`, used only by `drizzle.config.ts` (migrations need owner privileges RLS is designed to withhold from the app role).
  - [x] **Second bug found once `app_user` was in place:** with `BYPASSRLS` no longer masking it, both `companies` and `financial_records` policies turned out to have a **NULL `USING` clause live in the database** — `drizzle-kit push`'s first run against this DB dropped the condition (`db/schema/*.ts` and the generated migration SQL were always correct; the live policy just didn't match). A null-qual permissive policy denies every row, so `app_user` initially got zero rows/rejected inserts everywhere, not the expected tenant-scoped subset. Fixed by `DROP POLICY` + `CREATE POLICY ... USING (...)` with the exact condition from the migration file, for both tables. Re-ran `pnpm drizzle-kit push` afterward — reported "No changes detected" and left the fixed policies alone, so this was a one-time introspection issue on the initial push, not a recurring one. **If you ever re-run `push` and see `financial_strict_isolation` or `company_tenant_isolation` change, immediately verify with `SELECT policyname, qual FROM pg_policies` that `qual` is non-null before trusting it.**
  - [x] Verification: `db/scripts/verify-isolation.ts` run against `app_user` (real, non-bypassing role) now passes all three checks — org isolation, project-membership isolation, and the sanity check that a granted member can still see their own project.
  - Also fixed along the way (not in the original task list, but load-bearing): `db/index.ts` and `db/scripts/verify-isolation.ts` were using the `neon-http` driver, which **does not support transactions** — `withTenant()`'s `set_config(..., true)` needs a transaction to scope session variables per-request; without one, concurrent requests could read/write under the wrong tenant context. Switched both to `neon-serverless` (`Pool`, websocket-based, real transactions).

- [x] **1.3 Isolated Read Queries (`db/queries/`):**
  - [x] Create `db/queries/companies.ts`:
    - `getCompanies()`: Companies in the active org, for a company switcher.
  - [x] Create `db/queries/projects.ts`:
    - `getWorkspaceProjects(companyId)`: Lightweight query returning `id`, `name`, and `status` for sidebar navigation — implicitly scoped to projects the current user has a `project_members` grant for, not every project in the company.
    - `getProjectContainer(projectId)`: Fetches core project, property specs, and valuation details via `withTenant()`.
    - `getProjectFinancing(projectId)`: Fetches debt lenders and equity investor lists.
    - `getProjectRehabScope(projectId)`: Fetches categorized renovation line items.
    - `getProjectAnalysis(projectId)`: Fetches aggregate profitability calculations.

---

## Appendix: exact commands run against the live Neon DB (1.2 blocker fixes)

Ran manually, in this order, to fix the two bugs described in 1.2 above. Kept here as
a runbook — if RLS ever silently breaks again, this is what to check and how it was
fixed last time. `neondb_owner` connection used throughout (via `DATABASE_URL_MIGRATIONS`);
all SQL run via `@neondatabase/serverless`'s `Pool`, not `psql`, but is plain SQL and
works the same either way.

**1. Create the restricted app role** (first two attempts rejected by Neon's control
plane as "insecure password" despite meeting the stated 12-char/mixed-case bar —
worked once switched to a 32-char alphanumeric-only password; special characters may
trip a false positive in Neon's checker):

```sql
CREATE ROLE app_user NOBYPASSRLS LOGIN PASSWORD '<32-char mixed-case alphanumeric>';
```

**2. Grant it the privileges the app needs (not ownership):**

```sql
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO app_user;
```

**3. Verify the role's attributes:**

```sql
SELECT rolname, rolbypassrls, rolcanlogin FROM pg_roles WHERE rolname = 'app_user';
-- expect: rolbypassrls = false, rolcanlogin = true
```

**4. Diagnose the RLS insert failure** that appeared once `app_user` was wired into
`DATABASE_URL` (this is what led to finding the null-policy bug):

```sql
BEGIN;
SELECT set_config('request.jwt.claim.org_id', 'org_test_1', true);
SELECT current_setting('request.jwt.claim.org_id', true) AS v;
INSERT INTO companies (org_id, name) VALUES ('org_test_1', 'Test Co') RETURNING *;
ROLLBACK;
-- failed with "new row violates row-level security policy for table companies"
-- even though the setting matched the value being inserted — pointed at the
-- policy itself, not the session variable.
```

**5. Inspect the live policy definitions** (this is what to run any time RLS looks
like it's silently denying or allowing everything):

```sql
SELECT policyname, qual, with_check FROM pg_policies WHERE tablename = 'companies';
SELECT policyname, qual, with_check FROM pg_policies WHERE tablename = 'financial_records';
-- found: qual = NULL on both, despite db/schema/*.ts and the generated migration
-- SQL always having the correct USING condition. A null-qual PERMISSIVE policy
-- denies every row — this is why app_user got zero rows / rejected writes
-- everywhere, not a tenant-scoped subset.
```

**6. Fix `companies`:**

```sql
DROP POLICY company_tenant_isolation ON companies;

CREATE POLICY company_tenant_isolation ON companies AS PERMISSIVE FOR ALL TO public
USING (current_setting('request.jwt.claim.org_id', true) = org_id);
```

**7. Fix `financial_records`:**

```sql
DROP POLICY financial_strict_isolation ON financial_records;

CREATE POLICY financial_strict_isolation ON financial_records AS PERMISSIVE FOR ALL TO public
USING (
  EXISTS (
    SELECT 1 FROM project_members
    WHERE project_members.project_id = financial_records.project_id
      AND project_members.user_id = current_setting('request.jwt.claim.sub', true)
      AND project_members.project_role IN ('admin', 'investor')
  )
);
```

**8. Confirm the fix, and that `drizzle-kit push` doesn't undo it:**

```sql
SELECT tablename, policyname, qual IS NOT NULL AS has_qual FROM pg_policies;
-- expect: true for both companies and financial_records
```

```bash
pnpm drizzle-kit push --force
# reported "No changes detected" — re-running push did not touch the fixed
# policies, confirming this was a one-time introspection issue on the very
# first push against this database, not something that recurs on every run.
```

**9. Re-verify end-to-end, as `app_user` (not `neondb_owner`):**

```bash
set -a && source .env && set +a
pnpm exec tsx db/scripts/verify-isolation.ts
# PASS: org isolation (companies RLS)
# PASS: project-membership isolation (project_members join)
# PASS: sanity check (granted member sees project)
# All isolation checks passed.
```
