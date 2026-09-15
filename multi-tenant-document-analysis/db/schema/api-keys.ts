import { pgTable, uuid, text, timestamp, pgPolicy } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// External API auth. hashedKey is SHA-256 of the raw key — the raw value is
// shown once at creation and never stored. Two policies, not one:
//
// - api_key_tenant_isolation: normal org-scoped access (list/revoke keys
//   from the dashboard), same shape as companies.ts.
// - api_key_lookup_by_hash: resolving a bearer token to an org necessarily
//   happens BEFORE request.jwt.claim.org_id is known (that's what this query
//   determines) — that lookup can't be gated by an org_id session var that
//   doesn't exist yet. Gated by exact hashed_key match instead: a SHA-256
//   match is already proof of possessing the real key, so this isn't a
//   weaker check than the org_id one, just a different one for a different
//   step. Everything after resolution (the actual data reads) goes through
//   withTenant() as normal, scoped to the org the key resolved to.
export const apiKeys = pgTable(
  "api_keys",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    orgId: text("org_id").notNull(),
    name: text("name").notNull(),
    hashedKey: text("hashed_key").notNull().unique(),
    createdByUserId: text("created_by_user_id").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    revokedAt: timestamp("revoked_at"),
  },
  (table) => [
    pgPolicy("api_key_tenant_isolation", {
      for: "all",
      using: sql`current_setting('request.jwt.claim.org_id', true) = ${table.orgId}`,
    }),
    pgPolicy("api_key_lookup_by_hash", {
      for: "select",
      using: sql`${table.hashedKey} = current_setting('request.api_key_lookup_hash', true) AND ${table.revokedAt} IS NULL`,
    }),
  ]
).enableRLS();
