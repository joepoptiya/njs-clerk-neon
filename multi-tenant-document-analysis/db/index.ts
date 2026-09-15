import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { auth } from "@clerk/nextjs/server";
import { sql } from "drizzle-orm";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
}

const sqlClient = neon(process.env.DATABASE_URL);
const db = drizzle(sqlClient, { schema });

export async function withTenant<T>(
  callback: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>
): Promise<T> {
  const session = await auth();

  if (!session?.orgId) {
    throw new Error("withTenant: no active organization in session");
  }

  return db.transaction(async (tx) => {
    await tx.execute(sql`
      SELECT set_config('request.jwt.claim.org_id', ${session.orgId}, true);
      SELECT set_config('request.jwt.claim.org_role', ${session.orgRole ?? ""}, true);
    `);

    return callback(tx);
  });
}
