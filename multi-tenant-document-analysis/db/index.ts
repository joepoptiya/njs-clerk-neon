import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { sql } from "drizzle-orm";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
}

// neon-http has no transaction support, but withTenant() needs set_config(..., true)
// scoped to one transaction so concurrent requests can't leak each other's org/user
// context — neon-serverless (websocket, real connections) is required here.
//
// DATABASE_URL must be a NOBYPASSRLS role (e.g. app_user), never the table owner —
// owners bypass RLS entirely regardless of policies. Migrations (which need owner
// privileges) use DATABASE_URL_MIGRATIONS instead; see drizzle.config.ts.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

export interface TenantIdentity {
  orgId: string;
  orgRole: string | null;
  userId: string | null;
}

// Identity is a required param, not read from Clerk's auth() internally — this
// function runs for both Clerk-session callers (Server Actions/Components) and
// API-key callers (route handlers), which resolve identity differently. See
// db/auth/resolveIdentity.ts (Clerk) and db/auth/resolveApiKey.ts (API key).
export async function withTenant<T>(
  identity: TenantIdentity,
  callback: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>
): Promise<T> {
  if (!identity.orgId) {
    throw new Error("withTenant: no active organization");
  }

  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('request.jwt.claim.org_id', ${identity.orgId}, true)`);
    await tx.execute(sql`SELECT set_config('request.jwt.claim.org_role', ${identity.orgRole ?? ""}, true)`);
    await tx.execute(sql`SELECT set_config('request.jwt.claim.sub', ${identity.userId ?? ""}, true)`);

    return callback(tx);
  });
}
