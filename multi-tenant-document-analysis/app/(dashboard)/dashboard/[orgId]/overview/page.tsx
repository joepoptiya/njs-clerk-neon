import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";

interface OverviewPageProps {
  params: Promise<{ orgId: string }>;
}

export default async function OverviewPage(props: OverviewPageProps) {
  const { orgId } = await props.params;
  const { orgId: activeOrgId, orgRole } = await auth();

  // Guardrail: if URL orgId doesn't match the signed-in session orgId, 404
  if (activeOrgId !== orgId) {
    console.log("🔥 MISMATCH HIT: Active is", activeOrgId, "but URL is", orgId);
    notFound();
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header bar */}
      <header className="border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900">
            Workspace Overview
          </h1>
          <OrganizationSwitcher
            hidePersonal={true}
            afterSelectOrganizationUrl="/dashboard/:id/overview"
            afterCreateOrganizationUrl="/dashboard/:id/overview"
            afterLeaveOrganizationUrl="/dashboard/select-org"
          />
        </div>
        <UserButton />
      </header>

      {/* Content area */}
      <main className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="rounded-lg border p-5 bg-zinc-50 space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Active Tenant Context
          </h2>
          <p className="text-sm">
            <span className="text-zinc-500 font-mono">Organization ID:</span>{" "}
            <span className="font-semibold text-zinc-800">{orgId}</span>
          </p>
          <p className="text-sm">
            <span className="text-zinc-500 font-mono">Assigned Role:</span>{" "}
            <span className="font-semibold text-zinc-800">{orgRole ?? "None"}</span>
          </p>
        </div>
      </main>
    </div>
  );
}
