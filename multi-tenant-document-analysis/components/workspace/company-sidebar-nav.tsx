"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useParams, usePathname } from "next/navigation";
import { cn } from "cn";
import { listProjectsForNav } from "@/server/actions/workspace-nav";

interface Company {
  id: string;
  name: string;
}

interface Project {
  id: string;
  name: string;
  status: string;
}

interface CompanySidebarNavProps {
  orgId: string;
  companies: Company[];
  onNavigate?: () => void;
}

export function CompanySidebarNav({ orgId, companies, onNavigate }: CompanySidebarNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ companyId?: string }>();
  const selectedCompanyId = params.companyId ?? "";

  const [projects, setProjects] = React.useState<Project[]>([]);
  const [isExpanded, setIsExpanded] = React.useState(true);
  const [isPending, startTransition] = React.useTransition();

  React.useEffect(() => {
    if (!selectedCompanyId) {
      setProjects([]);
      return;
    }
    startTransition(async () => {
      const result = await listProjectsForNav(orgId, selectedCompanyId);
      setProjects(result);
    });
  }, [orgId, selectedCompanyId]);

  if (companies.length === 0) {
    return (
      <p className="p-3 text-xs text-muted-foreground">
        No companies yet.
      </p>
    );
  }

  return (
    <div className="space-y-2 p-2">
      <select
        value={selectedCompanyId}
        onChange={(e) => {
          if (e.target.value) router.push(`/dashboard/${orgId}/companies/${e.target.value}`);
        }}
        className="h-8 w-full rounded-md border border-border bg-background px-2 text-sm"
      >
        <option value="" disabled>
          Select a company…
        </option>
        {companies.map((company) => (
          <option key={company.id} value={company.id}>
            {company.name}
          </option>
        ))}
      </select>

      {selectedCompanyId && (
        <div>
          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            className="flex w-full items-center gap-1.5 px-1 py-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
          >
            <span className={cn("transition-transform", isExpanded ? "rotate-90" : "")}>›</span>
            Projects
          </button>

          {isExpanded && (
            <div className="space-y-0.5">
              {isPending && (
                <p className="px-3 py-1 text-xs text-muted-foreground">Loading…</p>
              )}
              {!isPending && projects.length === 0 && (
                <p className="px-3 py-1 text-xs text-muted-foreground">No projects yet.</p>
              )}
              {!isPending &&
                projects.map((project) => {
                  const href = `/dashboard/${orgId}/companies/${selectedCompanyId}/projects/${project.id}`;
                  const isActive = pathname === href;
                  return (
                    <Link
                      key={project.id}
                      href={href}
                      onClick={onNavigate}
                      className={cn(
                        "block rounded-md px-3 py-1 text-sm transition-colors",
                        isActive
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      {project.name}
                    </Link>
                  );
                })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
