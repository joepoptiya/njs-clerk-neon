interface Project {
  id: string;
  name: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export function ProjectDetail({ project }: { project: Project }) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">{project.name}</h1>
        <p className="text-sm text-muted-foreground">Project details.</p>
      </div>

      <div className="rounded-lg border border-border bg-card p-6 max-w-2xl space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Details
        </h2>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">Project ID:</span>
            <span className="font-mono font-medium text-foreground">{project.id}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">Status:</span>
            <span className="font-mono font-medium text-foreground">{project.status}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-mono text-xs">Created:</span>
            <span className="font-mono font-medium text-foreground">
              {project.createdAt.toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground max-w-2xl">
        Property specs, valuation, financing, and rehab scope aren&apos;t wired into this view yet — coming with the rest of Phase 2.
      </p>
    </div>
  );
}
