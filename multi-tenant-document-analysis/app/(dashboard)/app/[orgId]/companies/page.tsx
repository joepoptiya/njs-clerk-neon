import { CreateCompanyForm } from "@/components/workspace/create-company-form";

interface CompaniesEmptyStateProps {
  params: Promise<{ orgId: string }>;
}

export default async function CompaniesEmptyState(props: CompaniesEmptyStateProps) {
  const { orgId } = await props.params;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">Companies</h1>
        <p className="text-sm text-muted-foreground">Select a company to view its details, or create a new one.</p>
      </div>
      <CreateCompanyForm orgId={orgId} />
    </div>
  );
}
