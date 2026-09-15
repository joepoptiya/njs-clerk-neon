import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { auth } from "@clerk/nextjs/server";
import { sql } from "drizzle-orm";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
}

// neon-http has no transaction support, but withTenant() needs set_config(..., true)
// scoped to one transaction so concurrent requests can't leak each other's org/user
// context — neon-serverless (websocket, real connections) is required here.
//
// KNOWN GAP: DATABASE_URL currently connects as neondb_owner, which has BYPASSRLS
// (Postgres lets table/role owners skip RLS entirely). Every policy below is a
// no-op until the app connects as a non-owner role without BYPASSRLS — confirmed
// by db/scripts/verify-isolation.ts, which currently fails cross-org isolation
// for this reason. Not fixed here: creating DB roles was out of scope for this
// change. Before relying on RLS in any real environment: CREATE ROLE app_user
// NOBYPASSRLS LOGIN; GRANT (needed privileges) ON ALL TABLES IN SCHEMA public TO
// app_user; point DATABASE_URL at app_user's connection string instead.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

export async function withTenant<T>(
  callback: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>
): Promise<T> {
  const session = await auth();

  if (!session?.orgId) {
    throw new Error("withTenant: no active organization in session");
  }

  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('request.jwt.claim.org_id', ${session.orgId}, true)`);
    await tx.execute(sql`SELECT set_config('request.jwt.claim.org_role', ${session.orgRole ?? ""}, true)`);
    await tx.execute(sql`SELECT set_config('request.jwt.claim.sub', ${session.userId ?? ""}, true)`);

    return callback(tx);
  });
}
