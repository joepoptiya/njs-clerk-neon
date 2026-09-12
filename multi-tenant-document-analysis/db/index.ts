import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { auth } from "@clerk/nextjs/server";
import { sql } from "drizzle-orm";
import * as schema from "./schema";

export async function getScopedDb() {
    const session = await auth();
    const sqlClient = neon(process.env.DATABASE_URL!);
    const db = drizzle(sqlClient, { schema });

    // If a valid Clerk session and organization are active,
    // inject claims directly inside the Postgres session
    if (session?.orgId) {
        await db.execute(sql`
            SELECT set_config('request.jwt.claim.org_id', ${session.orgId}, true);
            SELECt set_config('request.jwt.claim.org_role', ${session.orgRole}, true);
        `);
    }

    return db;
}