import { eq } from "drizzle-orm";
import { withTenant, type TenantIdentity } from "@/db";
import { companies } from "@/db/schema";

// Companies in the active org, for a company switcher. org isolation comes
// from companies' RLS policy — no manual org_id filter needed here.
export async function getCompanies(identity: TenantIdentity) {
  return withTenant(identity, (tx) => tx.select().from(companies));
}

export async function getCompanyById(identity: TenantIdentity, companyId: string) {
  return withTenant(identity, async (tx) => {
    const [row] = await tx.select().from(companies).where(eq(companies.id, companyId));
    return row ?? null;
  });
}
