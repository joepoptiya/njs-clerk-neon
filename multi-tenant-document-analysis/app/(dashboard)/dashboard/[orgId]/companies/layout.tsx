import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { getCompanies } from "@/db/queries/companies";
import { resolveIdentity } from "@/db/auth/resolveIdentity";
import { CompanyNav } from "@/components/workspace/company-nav";

interface CompaniesLayoutProps {
  children: React.ReactNode;
  params: Promise<{ orgId: string }>;
}

export default async function CompaniesLayout(props: CompaniesLayoutProps) {
  const { orgId } = await props.params;
  const { orgId: activeOrgId } = await auth();

  if (activeOrgId !== orgId) {
    notFound();
  }

  const identity = await resolveIdentity();
  const companies = await getCompanies(identity);

  return (
    <div className="flex gap-6">
      <aside className="w-56 shrink-0 rounded-lg border border-border bg-card">
        <div className="border-b border-border px-3 py-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Companies
          </h2>
        </div>
        <CompanyNav orgId={orgId} companies={companies} />
      </aside>

      <div className="min-w-0 flex-1">{props.children}</div>
    </div>
  );
}
