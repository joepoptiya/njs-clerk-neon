// Query-layer isolation check, independent of any route-layer notFound() guard.
// Exercises the same set_config()+RLS mechanism withTenant() uses, but with
// hand-picked identities instead of a real Clerk session — run directly:
//   pnpm exec tsx db/scripts/verify-isolation.ts
import { createHash } from "node:crypto";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { and, eq, sql } from "drizzle-orm";
import * as schema from "../schema/index";
import { companies, projects, projectMembers, projectProperties, apiKeys } from "../schema/index";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

async function asIdentity<T>(
  orgId: string,
  userId: string,
  fn: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('request.jwt.claim.org_id', ${orgId}, true)`);
    await tx.execute(sql`SELECT set_config('request.jwt.claim.org_role', 'org:member', true)`);
    await tx.execute(sql`SELECT set_config('request.jwt.claim.sub', ${userId}, true)`);
    return fn(tx);
  });
}

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(`FAIL: ${message}`);
}

async function asHashLookup<T>(
  hash: string,
  fn: (tx: Parameters<Parameters<typeof db.transaction>[0]>[0]) => Promise<T>
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`SELECT set_config('request.api_key_lookup_hash', ${hash}, true)`);
    return fn(tx);
  });
}

async function main() {
  const orgA = `test-org-a-${Date.now()}`;
  const orgB = `test-org-b-${Date.now()}`;
  const userMember = `test-user-member-${Date.now()}`;
  const userOutsider = `test-user-outsider-${Date.now()}`;

  // Seed: company + project in org A, granted only to userMember.
  const [companyA] = await asIdentity(orgA, userMember, (tx) =>
    tx.insert(companies).values({ orgId: orgA, name: "Org A Co" }).returning()
  );
  const [companyB] = await asIdentity(orgB, userMember, (tx) =>
    tx.insert(companies).values({ orgId: orgB, name: "Org B Co" }).returning()
  );
  const [projectA] = await asIdentity(orgA, userMember, (tx) =>
    tx.insert(projects).values({ companyId: companyA.id, name: "Project A" }).returning()
  );
  await asIdentity(orgA, userMember, (tx) =>
    tx.insert(projectProperties).values({
      projectId: projectA.id,
      streetAddress: "123 Test St",
      city: "Testville",
      state: "CA",
      zip: "90000",
    })
  );
  await asIdentity(orgA, userMember, (tx) =>
    tx.insert(projectMembers).values({
      projectId: projectA.id,
      userId: userMember,
      projectRole: "admin",
    })
  );

  try {
    // 1. Org isolation: org B session must see zero rows for org A's company
    // (and everything under it, since projects/properties are FK-only).
    const crossOrgCompanies = await asIdentity(orgB, userMember, (tx) =>
      tx.select().from(companies).where(eq(companies.id, companyA.id))
    );
    assert(crossOrgCompanies.length === 0, "org isolation: org B saw org A's company");
    console.log("PASS: org isolation (companies RLS)");

    // 2. Project-membership isolation: a user in the right org, joined the
    // right way, but with no project_members row must get zero rows — the
    // case a flat org-only test would miss (projects itself has no RLS).
    const crossMemberProjects = await asIdentity(orgA, userOutsider, (tx) =>
      tx
        .select({ id: projects.id })
        .from(projects)
        .innerJoin(companies, eq(companies.id, projects.companyId))
        .innerJoin(
          projectMembers,
          and(eq(projectMembers.projectId, projects.id), eq(projectMembers.userId, userOutsider))
        )
        .where(eq(projects.id, projectA.id))
    );
    assert(
      crossMemberProjects.length === 0,
      "project-membership isolation: outsider (same org, no grant) saw the project"
    );
    console.log("PASS: project-membership isolation (project_members join)");

    // Sanity: the actual member CAN see it, so the above isn't just a broken query.
    const memberProjects = await asIdentity(orgA, userMember, (tx) =>
      tx
        .select({ id: projects.id })
        .from(projects)
        .innerJoin(companies, eq(companies.id, projects.companyId))
        .innerJoin(
          projectMembers,
          and(eq(projectMembers.projectId, projects.id), eq(projectMembers.userId, userMember))
        )
        .where(eq(projects.id, projectA.id))
    );
    assert(memberProjects.length === 1, "sanity check: granted member could not see own project");
    console.log("PASS: sanity check (granted member sees project)");

    // 4. api_keys: org-scoped isolation (same shape as companies) and the
    // separate hash-lookup policy that resolves a bearer token before org_id
    // is known.
    const rawKey = `test-key-${Date.now()}`;
    const hashedKey = createHash("sha256").update(rawKey).digest("hex");
    const [apiKey] = await asIdentity(orgA, userMember, (tx) =>
      tx.insert(apiKeys).values({ orgId: orgA, name: "Test Key", hashedKey, createdByUserId: userMember }).returning()
    );

    const crossOrgKeys = await asIdentity(orgB, userMember, (tx) =>
      tx.select().from(apiKeys).where(eq(apiKeys.id, apiKey.id))
    );
    assert(crossOrgKeys.length === 0, "api_keys org isolation: org B saw org A's key");
    console.log("PASS: api_keys org isolation");

    const lookupHit = await asHashLookup(hashedKey, (tx) =>
      tx.select({ orgId: apiKeys.orgId }).from(apiKeys).where(eq(apiKeys.hashedKey, hashedKey))
    );
    assert(lookupHit.length === 1 && lookupHit[0].orgId === orgA, "api_keys hash lookup: did not resolve to the right org");
    console.log("PASS: api_keys hash lookup resolves org (no org_id claim needed)");

    const lookupMiss = await asHashLookup("wrong-hash", (tx) =>
      tx.select().from(apiKeys).where(eq(apiKeys.hashedKey, hashedKey))
    );
    assert(lookupMiss.length === 0, "api_keys hash lookup: wrong hash still matched a row");
    console.log("PASS: api_keys hash lookup rejects wrong hash");

    await asIdentity(orgA, userMember, (tx) =>
      tx.update(apiKeys).set({ revokedAt: new Date() }).where(eq(apiKeys.id, apiKey.id))
    );
    const lookupRevoked = await asHashLookup(hashedKey, (tx) =>
      tx.select().from(apiKeys).where(eq(apiKeys.hashedKey, hashedKey))
    );
    assert(lookupRevoked.length === 0, "api_keys hash lookup: revoked key still resolved");
    console.log("PASS: api_keys hash lookup rejects revoked key");

    await asIdentity(orgA, userMember, (tx) => tx.delete(apiKeys).where(eq(apiKeys.id, apiKey.id)));
  } finally {
    // Cleanup: deleting companies cascades projects -> project_members/properties.
    await asIdentity(orgA, userMember, (tx) => tx.delete(companies).where(eq(companies.id, companyA.id)));
    await asIdentity(orgB, userMember, (tx) => tx.delete(companies).where(eq(companies.id, companyB.id)));
  }

  console.log("All isolation checks passed.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
