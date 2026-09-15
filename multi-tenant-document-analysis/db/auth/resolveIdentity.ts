import { auth } from "@clerk/nextjs/server";
import type { TenantIdentity } from "@/db";

// Identity resolution for Server Actions/Server Components — the browser UI
// path. Pulled out of withTenant() so it can also be called from API route
// handlers with a different resolver (db/auth/resolveApiKey.ts) that doesn't
// have a Clerk session.
export async function resolveIdentity(): Promise<TenantIdentity> {
  const session = await auth();

  if (!session?.orgId) {
    throw new Error("resolveIdentity: no active organization in session");
  }

  return {
    orgId: session.orgId,
    orgRole: session.orgRole ?? null,
    userId: session.userId ?? null,
  };
}
