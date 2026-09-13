import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { auth } from "@clerk/nextjs/server";
import { sql } from "drizzle-orm";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
}

const sqlClient = neon(process.env.DATABASE_URL);
export const db = drizzle(sqlClient, { schema });

// export async function getScopedDb() {
//     const session = await auth();
//     const sqlClient = neon(process.env.DATABASE_URL!);
//     const db = drizzle(sqlClient, { schema });
// 
//     // If a valid Clerk session and organization are active,
//     // inject claims directly inside the Postgres session
//     if (session?.orgId) {
//         await db.execute(sql`
//             SELECT set_config('request.jwt.claim.org_id', ${session.orgId}, true);
//             SELECT set_config('request.jwt.claim.org_role', ${session.orgRole}, true);
//         `);
//     }
// 
//     return db;
// }

export async function withTenant<T>(
  callback: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>
): Promise<T> {
  const session = await auth();

  return db.transaction(async (tx) => {
    if (session?.orgId) {
      await tx.execute(sql`
        SELECT set_config('request.jwt.claim.org_id', ${session.orgId}, true);
        SELECT set_config('request.jwt.claim.org_role', ${session.orgRole ?? ""}, true);
      `);
    }

    return callback(tx);
  });
}
