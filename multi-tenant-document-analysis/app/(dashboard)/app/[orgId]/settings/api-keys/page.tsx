import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { getApiKeys, getApiKeyProjectGrants } from "@/db/queries/api-keys";
import { getCompanies } from "@/db/queries/companies";
import { resolveIdentity } from "@/db/auth/resolveIdentity";
import { ApiKeysContent } from "@/components/api-keys-content";

interface ApiKeysPageProps {
  params: Promise<{ orgId: string }>;
}

export default async function ApiKeysPage(props: ApiKeysPageProps) {
  const { orgId } = await props.params;
  const { orgId: activeOrgId } = await auth();

  if (activeOrgId !== orgId) {
    notFound();
  }

  const identity = await resolveIdentity();
  const [keys, companies] = await Promise.all([getApiKeys(identity), getCompanies(identity)]);

  const keysWithGrants = await Promise.all(
    keys.map(async (key) => ({
      ...key,
      grants: await getApiKeyProjectGrants(identity, key.id),
    }))
  );

  return <ApiKeysContent orgId={orgId} keys={keysWithGrants} companies={companies} />;
}
