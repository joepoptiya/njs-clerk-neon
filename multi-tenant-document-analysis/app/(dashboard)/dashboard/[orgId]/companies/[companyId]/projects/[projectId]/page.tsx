import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { getProjectContainer } from "@/db/queries/projects";
import { resolveIdentity } from "@/db/auth/resolveIdentity";
import { ProjectDetail } from "@/components/workspace/project-detail";

interface ProjectDetailPageProps {
  params: Promise<{ orgId: string; companyId: string; projectId: string }>;
}

export default async function ProjectDetailPage(props: ProjectDetailPageProps) {
  const { orgId, projectId } = await props.params;
  const { orgId: activeOrgId } = await auth();

  if (activeOrgId !== orgId) {
    notFound();
  }

  const identity = await resolveIdentity();
  const container = await getProjectContainer(identity, projectId);

  if (!container) {
    notFound();
  }

  return <ProjectDetail project={container.project} />;
}
