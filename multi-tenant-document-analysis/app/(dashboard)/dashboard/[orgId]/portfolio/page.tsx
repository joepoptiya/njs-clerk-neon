import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { PortfolioContent } from "@/components/portfolio-content";

interface PortfolioPageProps {
  params: Promise<{ orgId: string }>;
}

export default async function PortfolioPage(props: PortfolioPageProps) {
  const { orgId } = await props.params;
  const { orgId: activeOrgId } = await auth();

  if (activeOrgId !== orgId) {
    notFound();
  }

  return <PortfolioContent />;
}
