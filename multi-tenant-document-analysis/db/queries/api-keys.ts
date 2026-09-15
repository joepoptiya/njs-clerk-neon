import { eq, isNull } from "drizzle-orm";
import { withTenant, type TenantIdentity } from "@/db";
import { apiKeys, projectMembers, projects } from "@/db/schema";

// Active (non-revoked) keys for the org, for the settings UI list.
export async function getApiKeys(identity: TenantIdentity) {
  return withTenant(identity, (tx) =>
    tx
      .select({
        id: apiKeys.id,
        name: apiKeys.name,
        createdAt: apiKeys.createdAt,
        revokedAt: apiKeys.revokedAt,
      })
      .from(apiKeys)
      .where(isNull(apiKeys.revokedAt))
  );
}

// Projects (within the org) a key's synthetic user currently has a
// project_members grant for — what the settings UI shows as "granted access".
export async function getApiKeyProjectGrants(identity: TenantIdentity, apiKeyId: string) {
  const syntheticUserId = `apikey_${apiKeyId}`;

  return withTenant(identity, (tx) =>
    tx
      .select({ projectId: projects.id, projectName: projects.name })
      .from(projectMembers)
      .innerJoin(projects, eq(projects.id, projectMembers.projectId))
      .where(eq(projectMembers.userId, syntheticUserId))
  );
}
