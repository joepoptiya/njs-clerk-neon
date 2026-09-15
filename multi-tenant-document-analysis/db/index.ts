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
// DATABASE_URL must be a NOBYPASSRLS role (e.g. app_user), never the table owner —
// owners bypass RLS entirely regardless of policies. Migrations (which need owner
// privileges) use DATABASE_URL_MIGRATIONS instead; see drizzle.config.ts.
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
