import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { getCompanyById } from "@/db/queries/companies";
import { getWorkspaceProjects } from "@/db/queries/projects";
import { resolveIdentity } from "@/db/auth/resolveIdentity";
import { CompanyDetail } from "@/components/workspace/company-detail";

interface CompanyDetailPageProps {
  params: Promise<{ orgId: string; companyId: string }>;
}

export default async function CompanyDetailPage(props: CompanyDetailPageProps) {
  const { orgId, companyId } = await props.params;
  const { orgId: activeOrgId } = await auth();

  if (activeOrgId !== orgId) {
    notFound();
  }

  const identity = await resolveIdentity();
  const company = await getCompanyById(identity, companyId);

  if (!company) {
    notFound();
  }

  const projects = await getWorkspaceProjects(identity, companyId);

  return <CompanyDetail company={company} projects={projects} />;
}
