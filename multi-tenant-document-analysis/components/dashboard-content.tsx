import Link from "next/link";

interface DashboardContentProps {
  orgId: string;
  orgRole: string | null;
}

export function DashboardContent({ orgId, orgRole }: DashboardContentProps) {
  return (
    <div className="space-y-6">
      {/* Title block */}
      <div>
        <h1 className="text-xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Active tenant session and role permissions. Debug view — not a product screen.
        </p>
      </div>

      {/* Tenant context card using semantic theme tokens */}
      <div className="rounded-lg border border-border bg-card p-6 shadow-xs max-w-2xl space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Active Tenant Context
        </h2>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">Organization ID:</span>
            <span className="font-mono font-medium text-foreground">{orgId}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">Assigned Role:</span>
            <span className="font-mono font-medium text-foreground">{orgRole ?? "None"}</span>
          </div>
        </div>
      </div>

      <Link
        href={`/app/${orgId}/settings/api-keys`}
        className="text-sm text-primary underline-offset-4 hover:underline"
      >
        Manage API keys →
      </Link>
    </div>
  );
}
