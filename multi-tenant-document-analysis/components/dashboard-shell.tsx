"use client";

import * as React from "react";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";
import { ThemeToggle } from "@/components/theme-toggle";
import { DashboardNavLinks } from "@/components/dashboard-nav-links";
import { CompanySidebarNav } from "@/components/workspace/company-sidebar-nav";

interface Company {
  id: string;
  name: string;
}

interface DashboardShellProps {
  orgId: string;
  companies: Company[];
  children: React.ReactNode;
}

export function DashboardShell({ orgId, companies, children }: DashboardShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen w-full bg-background text-foreground">
      {/* 1. Mobile Drawer Backdrop */}
      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          aria-hidden="true"
        />
      )}

      {/* 2. Mobile Drawer Menu */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-border bg-card transition-transform duration-200 ease-in-out md:hidden ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border p-4">
          <span className="text-base font-bold tracking-tight">FlipPositive</span>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="Close menu"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-border text-foreground hover:bg-muted cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="border-b border-border p-3">
          <OrganizationSwitcher
            hidePersonal={true}
            afterSelectOrganizationUrl="/dashboard/:id/overview"
            afterCreateOrganizationUrl="/dashboard/:id/overview"
            afterLeaveOrganizationUrl="/dashboard/select-org"
          />
        </div>

        <nav className="flex-1 overflow-y-auto p-2 space-y-4">
          <DashboardNavLinks orgId={orgId} onNavigate={() => setIsMobileMenuOpen(false)} />
          <CompanySidebarNav
            orgId={orgId}
            companies={companies}
            onNavigate={() => setIsMobileMenuOpen(false)}
          />
        </nav>
      </aside>

      {/* 3. Outer Flex Layout */}
      <div className="flex min-h-screen w-full">
        {/* Desktop Collapsible Sidebar (236px) */}
        <aside
          className={`sticky left-0 top-0 z-30 hidden h-screen shrink-0 flex-col border-r border-border bg-card transition-[width] duration-200 ease-in-out md:flex ${
            isSidebarOpen ? "w-[236px]" : "w-0 overflow-hidden border-r-0"
          }`}
        >
          <div className="flex items-center justify-between border-b border-border p-4">
            <span className="text-base font-bold tracking-tight">FlipPositive</span>
            <button
              type="button"
              onClick={() => setIsSidebarOpen(false)}
              aria-label="Collapse sidebar"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              ←
            </button>
          </div>

          <div className="border-b border-border p-3">
            <OrganizationSwitcher
              hidePersonal={true}
              afterSelectOrganizationUrl="/dashboard/:id/overview"
              afterCreateOrganizationUrl="/dashboard/:id/overview"
              afterLeaveOrganizationUrl="/dashboard/select-org"
            />
          </div>

          <nav className="flex-1 overflow-y-auto p-2 space-y-4">
            <DashboardNavLinks orgId={orgId} />
            <CompanySidebarNav orgId={orgId} companies={companies} />
          </nav>
        </aside>

        {/* 4. Main Viewport Wrapper */}
        <div className="flex flex-1 flex-col overflow-x-hidden">
          {/* Topbar: Pins to the actual viewport edge on mobile, avoids 1180px push */}
          <header className="sticky top-0 z-20 flex h-[60px] w-full items-center justify-between border-b border-border bg-background/90 px-4 md:px-[26px] backdrop-blur">
            <div className="flex items-center gap-3">
              {/* Mobile Hamburger Trigger */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                aria-label="Open mobile menu"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-border text-foreground hover:bg-muted md:hidden cursor-pointer"
              >
                ☰
              </button>

              {/* Desktop Sidebar Toggle */}
              {!isSidebarOpen && (
                <button
                  type="button"
                  onClick={() => setIsSidebarOpen(true)}
                  aria-label="Open sidebar"
                  className="hidden h-8 w-8 items-center justify-center rounded-md border border-border text-foreground hover:bg-muted md:flex cursor-pointer"
                >
                  ☰
                </button>
              )}

              <h2 className="text-sm font-semibold text-muted-foreground">Workspace</h2>
            </div>

            {/* Right controls stay anchored to the device screen */}
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <UserButton />
            </div>
          </header>

          {/* 5. Scrollable Workspace */}
          <div className="flex-1 overflow-x-auto">
            <main className="w-full min-w-0 md:min-w-[1180px] p-4 sm:p-6 md:p-[24px_26px_60px]">
                {children}
            </main>
          </div>

        </div>
      </div>
    </div>
  );
}
