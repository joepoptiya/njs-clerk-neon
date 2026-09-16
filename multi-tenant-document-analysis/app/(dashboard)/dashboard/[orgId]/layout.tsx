import { auth } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { getCompanies } from "@/db/queries/companies";
import { resolveIdentity } from "@/db/auth/resolveIdentity";

import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";
import { ThemeToggle } from "@/components/theme-toggle";

interface TenantLayoutProps {
    children: React.ReactNode;
    params: Promise<{ orgId: string }>;
}

export default async function TenantLayout(props: TenantLayoutProps) {
    const { userId, orgId: activeOrgId } = await auth();
    const { orgId: routeOrgId } = await props.params;

    // 1. Enforce authentication
    if (!userId) {
        redirect("/sign-in");
    }

    // 2. OrgLess user -> send to select/create org
    if (!activeOrgId) {
        redirect("/dashboard/select-org");
    }

    // 3. If Mismatch / Tampering -> 404
    if (activeOrgId !== routeOrgId) {
        notFound();
    }

    const identity = await resolveIdentity();
    const companies = await getCompanies(identity);

    return (
        <DashboardShell orgId={routeOrgId} companies={companies}>
            {props.children}
        </DashboardShell>
    );
}

