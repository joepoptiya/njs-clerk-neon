import { createHash } from "node:crypto";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { eq, sql } from "drizzle-orm";
import { apiKeys } from "@/db/schema";
import type { TenantIdentity } from "@/db";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema: { apiKeys } });

export function hashApiKey(rawKey: string): string {
  return createHash("sha256").update(rawKey).digest("hex");
}

// Resolves a bearer token to a TenantIdentity for a synthetic API-key user
// (see API_DESIGN.md "Identity"). Uses the api_key_lookup_by_hash RLS policy —
// the one read that can't be scoped by org_id, since org_id is what this
// determines. Returns null for a missing/revoked/unknown key; callers should
// respond 401, not distinguish the reason (don't leak which case it was).
export async function resolveApiKey(rawKey: string): Promise<TenantIdentity | null> {
  const hashedKey = hashApiKey(rawKey);

  const [row] = await db.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('request.api_key_lookup_hash', ${hashedKey}, true)`);
    return tx
      .select({ id: apiKeys.id, orgId: apiKeys.orgId })
      .from(apiKeys)
      .where(eq(apiKeys.hashedKey, hashedKey));
  });

  if (!row) return null;

  return {
    orgId: row.orgId,
    orgRole: null,
    userId: `apikey_${row.id}`,
  };
}
