"use server";

import { resolveIdentity } from "@/db/auth/resolveIdentity";
import { getWorkspaceProjects } from "@/db/queries/projects";

// For the sidebar's expandable project list under a selected company —
// only projects the signed-in user actually has a project_members grant
// for (getWorkspaceProjects), not every project in the company.
export async function listProjectsForNav(orgId: string, companyId: string) {
  const identity = await resolveIdentity();
  if (identity.orgId !== orgId) throw new Error("listProjectsForNav: orgId mismatch");

  return getWorkspaceProjects(identity, companyId);
}
