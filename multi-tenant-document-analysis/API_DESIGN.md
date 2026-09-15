# External API — Design Doc

Status: **scoping, not started**. Captures the decisions made so far so this can be
picked up without re-litigating them. Not a task list yet — see "Open questions"
before writing `IMPLEMENTATION_PLAN.md` tasks for this.

---

## Why this exists

External automation (outside this Next.js app — scripts, partner backends, Zapier-style
integrations) needs to read data out of this system. Server Actions (`server/actions/`,
Phase 2) can't serve that: they run inside this app's own server process, assume a live
Clerk browser session, and return whatever shape the DB layer happens to produce — none
of which holds for a caller that isn't this app.

This is a second, parallel front door — not a layer everything else routes through.

```
Browser (this app's UI)  →  Server Actions   →  db/queries/*.ts  →  Postgres
External caller          →  API route handlers →  db/queries/*.ts  →  Postgres
```

Both sides call the same query functions so there's one place tenant isolation and
business logic live. The API's job is narrower than the app's: be a stable, versioned,
API-key-authenticated HTTP contract for callers that aren't this app.

## Decided

**Scope: read-only, v1.** No write endpoints yet. Start with `projects` (and probably
`companies`, since `projects` has no `org_id` of its own — see Open questions).

**Auth: API keys, one per org.** Not OAuth/Clerk M2M — this is server-to-server
automation, not "act on behalf of a user." A new `api_keys` table (org-scoped, hashed
at rest, revocable) sits alongside the existing Clerk-based session auth; it does not
replace it. `proxy.ts` currently only resolves Clerk sessions — API requests carrying
`Authorization: Bearer <key>` need their own resolution path that produces the same
`{ orgId, orgRole, userId }` shape `withTenant()` already expects, so RLS enforcement
is unchanged.

**Identity: API key = synthetic user, explicit per-project grants.** Not a bypass of
`project_members`. Each API key gets its own synthetic `userId` (e.g.
`apikey_<api_keys.id>`, not a real Clerk `sub` — `project_members.userId` is plain
`text`, no FK to Clerk, so this is a legal value with no schema change). An org admin
must explicitly add that synthetic user to `project_members` per project, the same flow
as granting a human teammate access — a new key starts with zero visible projects.
Chosen over org/company-wide bypass because it reuses `project_members` + RLS exactly
as they exist today (no new authz branch in `db/queries/*.ts`, no new RLS policy), and
because a leaked key is scoped to only the projects someone deliberately granted it,
not the whole org.

**Query functions take identity as a parameter, not `auth()`.** Today every function in
`db/queries/*.ts` calls Clerk's `auth()` internally to get `userId` — that only works
inside a real Clerk session and can't serve an API-key caller. These functions change
to accept `{ userId, orgId, orgRole }` as an explicit argument; callers (Server Actions
*and* API route handlers) resolve identity first (Clerk session vs. API key lookup) and
pass it in. `withTenant()`'s signature changes the same way — it stops calling `auth()`
itself and takes the resolved identity instead. This is a real, if mechanical,
refactor of every existing Phase 1 query function and `withTenant()` — not additive;
flag for Phase 2/API sequencing since it touches already-written code.

**Contract: DTOs, not raw rows.** Route handlers map DB rows into explicit response
DTOs before serializing — never return a Drizzle row shape directly. Reason: once an
external caller depends on a JSON shape, it's a public contract. Renaming a column or
restructuring `project_analyses` internally must not silently break every integration.
Same logic applies to input: incoming request bodies/params get Zod validation (same
pattern as `lib/validations/` for Server Actions) before touching `db/queries/*.ts`.

**Where it lives:** `app/api/v1/...` route handlers. This is the one place in the app
where `route.ts` is the right tool — everywhere else stays Server Actions /
Server Components.

**Sequencing:** after Phase 2 (mutations need to exist and be stable before exposing
reads that mirror them), can run in parallel with Phase 3/4 UI work since it barely
touches components. Not yet added to `IMPLEMENTATION_PLAN.md` — do that once the open
questions below are resolved.

## Open questions

- **`projects` has no `org_id` column** — isolation flows through `companies`. Does the
  API expose `companies` as a resource too, or only nested under a company, or is
  `projects` re-scoped to accept an org-scoped list call some other way?
- **Rate limiting** — per-key? Needed before this ships publicly, not necessarily for
  v1/internal use.
- **Versioning strategy beyond the `/v1/` prefix** — how a v2 gets introduced later
  without breaking v1 callers.
- **Key issuance/rotation UX** — dashboard UI to generate/revoke keys, or CLI/manual
  only for v1?
- **Response pagination** — none of the existing query functions paginate; a `projects`
  list endpoint for an org with many projects will need it even if the UI doesn't yet.

## Explicitly deferred

- Write endpoints (create/update/delete via API).
- OAuth / acting-on-behalf-of-a-user flows.
- Webhooks (outbound events to external systems) — different problem, not addressed here.

## API signatures (draft)

Illustrative, not final — every `TBD` below is blocked on an item in "Open questions"
and must be resolved before this becomes real route handlers. Shapes are grounded in
the current schema (`db/schema/`) but are the *public DTO*, not the DB row: field names
are camelCase JSON, not raw column names, and nothing internal-only (e.g. RLS plumbing)
is exposed.

All endpoints:
- `Authorization: Bearer <api_key>` required. Missing/invalid → `401`.
- Key resolves to exactly one `{ orgId, userId }` (the key's synthetic user — see
  "Identity" in Decided). Requests never take `orgId` as a param; it's implied by the
  key. A key can never see another org's data regardless of what's requested, and only
  sees the specific projects its synthetic user has been granted via `project_members`.
- Errors: `{ "error": { "code": string, "message": string } }`, standard HTTP status.
- List endpoints are paginated (open question: exact scheme) — draft uses cursor-based
  `?cursor=&limit=` below, placeholder pending decision.

---

### `GET /api/v1/companies`

List companies in the caller's org.

**Response `200`**
```jsonc
{
  "data": [
    { "id": "uuid", "name": "string", "createdAt": "2026-01-01T00:00:00Z" }
  ],
  "nextCursor": "string | null"
}
```

### `GET /api/v1/companies/{companyId}`

**Response `200`**
```jsonc
{ "id": "uuid", "name": "string", "createdAt": "2026-01-01T00:00:00Z" }
```
**`404`** — not found, or not visible to this org (same response either way; never
confirm existence of another org's resource).

---

### `GET /api/v1/projects`

TBD whether this takes `companyId` as a required query param or lists across the
whole org — depends on the `projects` has-no-`org_id` open question above.

**Response `200`**
```jsonc
{
  "data": [
    {
      "id": "uuid",
      "companyId": "uuid",
      "name": "string",
      "status": "prospect | in_rehab | listed | closed",
      "createdAt": "2026-01-01T00:00:00Z",
      "updatedAt": "2026-01-01T00:00:00Z"
    }
  ],
  "nextCursor": "string | null"
}
```

### `GET /api/v1/projects/{projectId}`

Maps to `getProjectContainer()` in `db/queries/projects.ts` — project + property specs
+ valuation. The `project_members` grant check is unchanged: this endpoint returns
`404` unless the key's synthetic user has been explicitly granted this project.

**Response `200`**
```jsonc
{
  "id": "uuid",
  "companyId": "uuid",
  "name": "string",
  "status": "prospect | in_rehab | listed | closed",
  "property": {
    "streetAddress": "string",
    "city": "string",
    "state": "string",
    "zip": "string",
    "apnParcel": "string | null",
    "yearBuilt": "number | null",
    "beds": "number | null",
    "baths": "number | null",
    "sqft": "number | null",
    "propertyType": "string | null",
    "hoaMonthlyFee": "number | null",
    "annualTaxes": "number | null"
  } | null,
  "valuation": {
    "purchasePriceCents": "number | null",
    "asIsValueCents": "number | null",
    "arvCents": "number | null",
    "holdingPeriodMonths": "number | null",
    "closingCostsInCents": "number | null",
    "closingCostsOutCents": "number | null",
    "defaultContingencyRate": "number | null"
  } | null
}
```
All `*Cents` fields are integers, USD cents (matches storage — DB comment: "Dollar
amounts stored in cents to avoid floating-point error"). DTO field names carry the
`Cents` suffix explicitly so an external caller can't mistake them for dollars; the DB
columns themselves don't have this suffix, this is a naming choice for the public
contract only.

**`404`** — not found or not visible to this key's scope.

### `GET /api/v1/projects/{projectId}/financing`

Maps to `getProjectFinancing()`. Lenders + investors for the capital stack.

**Response `200`**
```jsonc
{
  "lenders": [
    {
      "id": "uuid",
      "lenderName": "string",
      "lenderType": "string",
      "loanAmountCents": "number",
      "interestRate": "number",
      "pointsOrigination": "number | null",
      "termMonths": "number | null",
      "position": "number | null"
    }
  ],
  "investors": [
    {
      "id": "uuid",
      "investorName": "string",
      "equityCommittedCents": "number",
      "equitySharePercentage": "number | null",
      "preferredReturnRate": "number | null"
    }
  ]
}
```
`interestRate`, `equitySharePercentage`, `preferredReturnRate` are decimal fractions
(e.g. `0.085` = 8.5%), matching how `real` columns are used elsewhere in this schema —
confirm against actual write-path validation (`lib/validations/financing.ts`, Phase 2)
once that exists, this doc infers the convention from the column type alone.

### `GET /api/v1/projects/{projectId}/rehab-scope`

Maps to `getProjectRehabScope()`. Categorized renovation line items.

**Response `200`**
```jsonc
{
  "data": [
    {
      "id": "uuid",
      "category": "string",
      "itemName": "string",
      "estimatedCostCents": "number",
      "actualCostCents": "number | null"
    }
  ]
}
```

### `GET /api/v1/projects/{projectId}/analysis`

Maps to `getProjectAnalysis()`. Aggregate profitability metrics.

**Response `200`**
```jsonc
{
  "requiredFundingTotalCents": "number | null",
  "projectedProfitCents": "number | null",
  "projectedRoi": "number | null",
  "annualizedReturn": "number | null"
}
```
`projectedRoi` / `annualizedReturn` are decimal fractions, same convention as the
financing endpoint's rate fields.

**`404`** — no analysis exists yet for this project (valid state, not an error — a new
project has no analysis until Phase 2's calculation engine runs).
