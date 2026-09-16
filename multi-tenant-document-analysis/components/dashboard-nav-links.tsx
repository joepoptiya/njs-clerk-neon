"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

interface DashboardNavLinksProps {
  orgId: string;
  onNavigate?: () => void;
}

const LINKS = [
  { label: "Portfolio", segment: "portfolio" },
  { label: "Overview", segment: "overview" },
  { label: "Companies", segment: "companies" },
  { label: "API Keys", segment: "settings/api-keys" },
];

export function DashboardNavLinks({ orgId, onNavigate }: DashboardNavLinksProps) {
  const pathname = usePathname();

  return (
    <div className="space-y-1">
      {LINKS.map((link) => {
        const href = `/dashboard/${orgId}/${link.segment}`;
        const isActive = pathname === href;
        return (
          <Link
            key={link.segment}
            href={href}
            onClick={onNavigate}
            className={cn(
              "block rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
