"use server";

import { revalidatePath } from "next/cache";
import { resolveIdentity } from "@/db/auth/resolveIdentity";
import { withTenant } from "@/db";
import { companies } from "@/db/schema";
import { createCompanySchema } from "@/lib/validations/company";

export async function createCompany(orgId: string, formData: FormData) {
  const identity = await resolveIdentity();
  if (identity.orgId !== orgId) throw new Error("createCompany: orgId mismatch");

  const parsed = createCompanySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  await withTenant(identity, (tx) =>
    tx.insert(companies).values({ orgId, name: parsed.data.name })
  );

  revalidatePath(`/dashboard/${orgId}/companies`);
  return { error: null };
}
