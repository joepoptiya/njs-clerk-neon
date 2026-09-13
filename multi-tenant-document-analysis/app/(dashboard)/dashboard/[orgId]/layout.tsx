import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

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

    // 2. Prevent IDOR / URL Tampering:
    // Disallow access if the session cookie doens't match the route param
    if (!activeOrgId || activeOrgId != routeOrgId) {
        redirect("/dashboard/select-org");
    }

    return <>{props.children}</>;
}