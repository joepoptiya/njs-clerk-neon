import { OrganizationList } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function SelectOrgPage() {
    const { userId, orgId } = await auth();

    // 1. Require authentication
    if (!userId) {
        redirect("/sign-in");
    }

    // 2. If the user already has an active org selected, send them directly to the overview
    if (orgId) {
        //redirect("/dashboard/${orgId}/overview");
        redirect(`/dashboard/${orgId}/overview`);
    } 

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-zinc-50">
            <div className="w-full max-w-md space-y-4 text-center">
                <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
                    Select an Organization
                </h1>
                <p className="text-sm text-zinc-600">
                    Choos a workspace to continue, or create a new one to get started.
                </p>
                <div>
                    <OrganizationList
                        hidePersonal={true}
                        afterSelectOrganizationUrl="/dashboard/:id/overview"
                        afterCreateOrganizationUrl="/dashboard/:id/overview"
                    />
                </div>
            </div>
        </div>
    );
}