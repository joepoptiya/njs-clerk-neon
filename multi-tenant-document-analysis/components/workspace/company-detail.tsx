interface Company {
  id: string;
  name: string;
  createdAt: Date;
}

interface CompanyDetailProps {
  company: Company;
}

export function CompanyDetail({ company }: CompanyDetailProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">{company.name}</h1>
        <p className="text-sm text-muted-foreground">Company details.</p>
      </div>

      <div className="rounded-lg border border-border bg-card p-6 max-w-2xl space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Details
        </h2>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">Company ID:</span>
            <span className="font-mono font-medium text-foreground">{company.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">Created:</span>
            <span className="font-mono font-medium text-foreground">
              {company.createdAt.toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
