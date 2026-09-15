import { withTenant } from "@/db";
import { companies } from "@/db/schema";

// Companies in the active org, for a company switcher. org isolation comes
// from companies' RLS policy — no manual org_id filter needed here.
export async function getCompanies() {
  return withTenant((tx) => tx.select().from(companies));
}
