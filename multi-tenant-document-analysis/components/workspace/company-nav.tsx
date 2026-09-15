"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

interface Company {
  id: string;
  name: string;
}

interface CompanyNavProps {
  orgId: string;
  companies: Company[];
}

export function CompanyNav({ orgId, companies }: CompanyNavProps) {
  const pathname = usePathname();

  if (companies.length === 0) {
    return (
      <p className="p-3 text-xs text-muted-foreground">
        No companies yet.
      </p>
    );
  }

  return (
    <div className="space-y-1 p-2">
      {companies.map((company) => {
        const href = `/dashboard/${orgId}/companies/${company.id}`;
        const isActive = pathname === href;
        return (
          <Link
            key={company.id}
            href={href}
            className={cn(
              "block rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {company.name}
          </Link>
        );
      })}
    </div>
  );
}
