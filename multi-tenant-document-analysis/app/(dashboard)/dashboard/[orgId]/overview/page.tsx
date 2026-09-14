import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { OverviewContent } from "@/components/overview-content";

interface OverviewPageProps {
  params: Promise<{ orgId: string }>;
}

export default async function OverviewPage(props: OverviewPageProps) {
  const { orgId } = await props.params;
  const { orgId: activeOrgId, orgRole } = await auth();

  // Guardrail: if URL orgId doesn't match the signed-in session orgId, 404
  if (activeOrgId !== orgId) {
    notFound();
  }

  return <OverviewContent orgId={orgId} orgRole={orgRole ?? null} />;
}
