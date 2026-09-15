"use server";

import { randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { resolveIdentity } from "@/db/auth/resolveIdentity";
import { hashApiKey } from "@/db/auth/resolveApiKey";
import { withTenant } from "@/db";
import { apiKeys, projectMembers } from "@/db/schema";
import { getAllProjectsForCompany } from "@/db/queries/projects";

// For the grant-access picker: every project in a company, once an admin has
// picked which company to grant from — not filtered to the admin's own
// project_members grants (getAllProjectsForCompany, not getWorkspaceProjects;
// see that function's comment). No org-wide project list exists (see
// API_DESIGN.md open questions), so the UI scopes by company the same way
// the API does.
export async function listProjectsForGrantPicker(orgId: string, companyId: string) {
  const identity = await resolveIdentity();
  if (identity.orgId !== orgId) throw new Error("listProjectsForGrantPicker: orgId mismatch");

  return getAllProjectsForCompany(identity, companyId);
}

// Raw key is returned once, here, and never stored — only its SHA-256 hash
// is persisted (db/schema/api-keys.ts). The caller (the settings page) must
// show it to the user immediately; it cannot be recovered afterward.
export async function createApiKey(orgId: string, name: string) {
  const identity = await resolveIdentity();
  if (identity.orgId !== orgId) throw new Error("createApiKey: orgId mismatch");
  if (!identity.userId) throw new Error("createApiKey: no authenticated user");
  if (!name.trim()) throw new Error("createApiKey: name is required");

  const rawKey = `sk_${randomBytes(24).toString("hex")}`;
  const hashedKey = hashApiKey(rawKey);

  await withTenant(identity, (tx) =>
    tx.insert(apiKeys).values({ orgId, name: name.trim(), hashedKey, createdByUserId: identity.userId! })
  );

  revalidatePath(`/dashboard/${orgId}/settings/api-keys`);
  return { rawKey };
}

export async function revokeApiKey(orgId: string, apiKeyId: string) {
  const identity = await resolveIdentity();
  if (identity.orgId !== orgId) throw new Error("revokeApiKey: orgId mismatch");

  await withTenant(identity, (tx) =>
    tx.update(apiKeys).set({ revokedAt: new Date() }).where(eq(apiKeys.id, apiKeyId))
  );

  revalidatePath(`/dashboard/${orgId}/settings/api-keys`);
}

// Grants the key's synthetic user access to a project — same project_members
// mechanism a human teammate would get. See API_DESIGN.md "Identity".
export async function grantApiKeyProject(orgId: string, apiKeyId: string, projectId: string) {
  const identity = await resolveIdentity();
  if (identity.orgId !== orgId) throw new Error("grantApiKeyProject: orgId mismatch");

  await withTenant(identity, (tx) =>
    tx
      .insert(projectMembers)
      .values({ projectId, userId: `apikey_${apiKeyId}`, projectRole: "readonly" })
      .onConflictDoNothing()
  );

  revalidatePath(`/dashboard/${orgId}/settings/api-keys`);
}

export async function revokeApiKeyProject(orgId: string, apiKeyId: string, projectId: string) {
  const identity = await resolveIdentity();
  if (identity.orgId !== orgId) throw new Error("revokeApiKeyProject: orgId mismatch");

  const syntheticUserId = `apikey_${apiKeyId}`;
  await withTenant(identity, (tx) =>
    tx
      .delete(projectMembers)
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, syntheticUserId)))
  );

  revalidatePath(`/dashboard/${orgId}/settings/api-keys`);
}
