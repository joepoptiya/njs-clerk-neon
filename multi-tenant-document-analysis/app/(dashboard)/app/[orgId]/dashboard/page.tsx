import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { DashboardContent } from "@/components/dashboard-content";

interface DashboardPageProps {
  params: Promise<{ orgId: string }>;
}

export default async function DashboardPage(props: DashboardPageProps) {
  const { orgId } = await props.params;
  const { orgId: activeOrgId, orgRole } = await auth();

  // Guardrail: if URL orgId doesn't match the signed-in session orgId, 404
  if (activeOrgId !== orgId) {
    notFound();
  }

  return <DashboardContent orgId={orgId} orgRole={orgRole ?? null} />;
}
