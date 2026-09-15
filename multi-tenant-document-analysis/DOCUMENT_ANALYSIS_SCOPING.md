# Document Storage & LLM Analysis — Scoping Notes

Status: **tabled**, pending a platform-wide authorization design. Not yet part of
`IMPLEMENTATION_PLAN.md`. Capturing what's been decided so this can resume without
re-litigating it.

---

## Decided

**Attachment scope**
- A document can belong to a project (deal-specific: contracts, inspections, closing docs)
  or to the org directly with no project (company-wide: operating agreements, master
  lender agreements, templates).
- This breaks the FK-only isolation rule from `IMPLEMENTATION_PLAN.md` Section 3 —
  org-level documents have no `project_id` to inherit isolation from. `documents` will
  need its own `org_id` + RLS policy, same pattern as `financial_records`, with
  `project_id` as an optional FK for the project-scoped case.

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

## Open — blocked on platform-wide authorization design

The user flagged that document access control needs to be decided **once, for the
whole platform**, not per-feature — so this section is intentionally unresolved.

**What's known so far:**
- Access is not a simple role gate. It needs to support:
  - Role-based rules (like `financial_records`' `org:admin`/`org:investor` check), **and**
  - Explicit per-user grants on top of/instead of role (e.g. "only these 3 people
    can see this specific contract").
- Default visibility on upload: **fail closed** — a new document is visible only to
  its uploader and org admins until someone explicitly grants broader access. This
  is stricter than every other table in the schema so far (which default to
  "any org member with project access").
- The user also wants the *option* to encrypt specific documents on demand
  (field/file-level encryption for particularly sensitive docs) — not blanket
  encryption of every document, but a per-document opt-in.

**Why this is bigger than it looks:** a real implementation needs a
`document_access` (or similar) grants table, an RLS policy that checks org role
**and** explicit grants **and** project-level project access all at once, a UI for
managing who has access to what, and a decision on how "fail closed by default"
interacts with the FK-only isolation model used everywhere else in this schema
(fail-closed-by-default is a per-row default, not a tenant-isolation concern, so
it likely lives in the RLS policy's `USING` clause alongside the org check, not as
a separate mechanism — but this needs to be designed against the platform-wide
authorization model, not decided in isolation here).

**Explicitly deferred questions for that future authorization design session:**
1. Does the platform get a general-purpose grants/ACL primitive usable by any table
   (documents, and whatever needs per-record access later), or is this document-specific?
2. How do role-based rules and explicit grants combine — is an explicit grant additive
   only (can only widen access beyond role), or can it also narrow (restrict an admin
   from a document they'd otherwise see by role)?
3. Where does "encrypt this specific document on demand" fit — application-level
   encryption before the file hits object storage, Postgres column encryption for
   extracted text/embeddings, or both? Encrypting extracted text is in tension with
   making it searchable/embeddable for RAG — needs explicit resolution, since an
   encrypted document likely can't be embedded in plaintext vector search without
   defeating the point of encrypting it.
4. Does the existing Clerk org-role model (`org:admin`, `org:investor`, etc.) carry
   enough granularity for per-document grants, or does authorization need a concept
   independent of Clerk roles?

---

## Not yet discussed

- Report generation format/delivery (in-app view only, export to PDF, etc.)
- Retention/versioning when a document is replaced or deleted
- Cost controls on LLM/embedding calls (rate limits, per-org quotas)
