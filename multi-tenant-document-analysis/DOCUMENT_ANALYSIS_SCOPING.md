# Document Storage & LLM Analysis — Scoping Notes

Status: **tabled**, pending the remaining open questions below. The platform-wide
authorization *shape* is now decided (see `IMPLEMENTATION_PLAN.md` Section 3: Org →
Company → Project hierarchy, `project_members` as the general-purpose per-user grants
table) — this doc still needs to work out how document access maps onto that shape,
plus the encryption question, before documents join the plan. Capturing what's been
decided so this can resume without re-litigating it.

---

## Decided

**Attachment scope**
- A document can belong to a project (deal-specific: contracts, inspections, closing docs)
  or to a company directly with no project (company-wide: operating agreements, master
  lender agreements, templates) — updated to match the Org → Company → Project hierarchy
  now in `IMPLEMENTATION_PLAN.md` Section 3 (previously written as "org-level," before
  the Company tier existed).
- This breaks the FK-only isolation rule for satellite tables — a company-level document
  has no `project_id` to inherit isolation from. `documents` will likely need `companyId`
  as its anchor FK (own RLS policy off `companies`, same shape `financial_records` used
  off `orgId` before its Phase 1 migration), with `projectId` as an optional FK for the
  project-scoped case. Needs to be worked through once ACL shape (below) is settled,
  since the access model may end up driving how this is keyed.

**Document types (v1)**
- PDF and Office docs (DOCX/XLSX) — both have machine-extractable text, no OCR needed.
- Images / scanned docs are explicitly **deferred to v2** (they need an OCR step first).

**Storage**
- Object storage for file bytes, Postgres only stores metadata + storage key.
- Recommended: Vercel Blob if deploying on Vercel (no new infra, works with Server
  Action direct uploads); Cloudflare R2 as the alternative if not on Vercel.
- No hard constraint from the user — pick the standard option for this stack.

**Processing pipeline & trigger**
- Not automatic on upload. Flow is: upload → appears in a document library → user
  selects/tags which documents need processing → queued job does extraction.
- Job does: extract text → chunk → embed → store, making content available for
  Q&A and reports afterward.
- Recommended execution: Vercel-native background work (Vercel Queue / `after()`),
  not a dedicated workflow service (Inngest/Trigger.dev) — the per-document job is
  bounded (minutes-scale, not long-running/complex fan-out), so a dedicated queue
  service would be new infra for a problem serverless functions already solve.
  Revisit only if jobs start needing long-running multi-step retries.

**Retrieval approach**
- Recommended: Postgres + `pgvector` (Neon supports it as an extension) rather than
  a separate vector database. Chunk + embed + store vectors in Postgres, semantic
  search feeds the LLM at query time (standard RAG shape).
- Rejected: pasting full document text into the prompt with no retrieval step —
  breaks down once a project accumulates more documents than fit in context, which
  is expected quickly for a multi-document deal (contracts + inspections + closing
  docs + lender terms).

**Analysis output (v1)**
- Q&A chat over a project's (or org's) document library, using RAG.
- Generated reports pulling from multiple documents (e.g. "summarize all lender
  terms across this deal").
- Per-document summary shown in the document library list.

---

## Open — resolved in part, still blocking

**Resolved by `IMPLEMENTATION_PLAN.md` Section 3:** the platform now has a
general-purpose per-user grants primitive — `project_members` (`projectId`, `userId`,
`projectRole`) — used to give a specific user explicit access to a specific project,
independent of company membership. Document access should reuse this same shape
(a `document_access`-style grants table keyed the same way) rather than invent a
second mechanism. This answers what was open question 1 below.

**Still open — needs a decision before documents can join the plan:**
- Access is not a simple role gate. It needs to support:
  - Role-based rules (like `financial_records`' `org:admin`/`org:investor` check,
    itself being migrated in Phase 1 to a `project_role` check via `project_members`), **and**
  - Explicit per-user grants on top of/instead of role (e.g. "only these 3 people
    can see this specific contract") — likely a `document_access` table shaped like
    `project_members`.
- Default visibility on upload: **fail closed** — a new document is visible only to
  its uploader and admins until someone explicitly grants broader access. This is
  stricter than the default elsewhere in the schema (project satellite tables are
  visible to anyone with a `project_members` grant on the parent project, no extra
  per-row gate) — worth deciding whether that's a document-specific policy or a
  pattern other sensitive tables should adopt too.
- The user also wants the *option* to encrypt specific documents on demand
  (field/file-level encryption for particularly sensitive docs) — not blanket
  encryption of every document, but a per-document opt-in.

**Remaining deferred questions:**
1. ~~Does the platform get a general-purpose grants/ACL primitive usable by any table?~~
   Resolved — yes, `project_members`, reused for documents.
2. How do role-based rules and explicit grants combine — is an explicit grant additive
   only (can only widen access beyond role), or can it also narrow (restrict an admin
   from a document they'd otherwise see by role)?
3. Where does "encrypt this specific document on demand" fit — application-level
   encryption before the file hits object storage, Postgres column encryption for
   extracted text/embeddings, or both? Encrypting extracted text is in tension with
   making it searchable/embeddable for RAG — needs explicit resolution, since an
   encrypted document likely can't be embedded in plaintext vector search without
   defeating the point of encrypting it.
4. Does the project-scoped role model (`project_role` on `project_members`) carry
   enough granularity for per-document grants, or does document access need its own
   role concept independent of project roles?

---

## Not yet discussed

- Report generation format/delivery (in-app view only, export to PDF, etc.)
- Retention/versioning when a document is replaced or deleted
- Cost controls on LLM/embedding calls (rate limits, per-org quotas)
