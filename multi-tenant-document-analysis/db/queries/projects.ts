import { and, eq } from "drizzle-orm";
import { withTenant, type TenantIdentity } from "@/db";
import {
  projects,
  projectMembers,
  projectProperties,
  projectValuations,
  projectLenders,
  projectInvestors,
  projectRehabItems,
  projectAnalyses,
  companies,
} from "@/db/schema";

// Lightweight list for sidebar navigation. projects has no RLS of its own —
// org isolation flows through the companies join, and project visibility
// additionally requires a project_members grant for the current user.
export async function getWorkspaceProjects(identity: TenantIdentity, companyId: string) {
  if (!identity.userId) throw new Error("getWorkspaceProjects: identity has no userId");
  const userId = identity.userId;

  return withTenant(identity, (tx) =>
    tx
      .select({ id: projects.id, name: projects.name, status: projects.status })
      .from(projects)
      .innerJoin(companies, eq(companies.id, projects.companyId))
      .innerJoin(
        projectMembers,
        and(eq(projectMembers.projectId, projects.id), eq(projectMembers.userId, userId))
      )
      .where(eq(projects.companyId, companyId))
  );
}

// All projects in a company, with NO project_members filter — unlike
// getWorkspaceProjects above. For admin surfaces (e.g. the API key grant
// picker) where the caller needs to see every project to pick from, not just
// ones they personally belong to. org isolation still holds via the
// companies join/RLS; only the per-user grant check is intentionally absent.
export async function getAllProjectsForCompany(identity: TenantIdentity, companyId: string) {
  return withTenant(identity, (tx) =>
    tx
      .select({ id: projects.id, name: projects.name, status: projects.status })
      .from(projects)
      .innerJoin(companies, eq(companies.id, projects.companyId))
      .where(eq(projects.companyId, companyId))
  );
}

// Core project + property specs + valuation, scoped to the current user's
// project_members grant (not just company/org membership).
export async function getProjectContainer(identity: TenantIdentity, projectId: string) {
  if (!identity.userId) throw new Error("getProjectContainer: identity has no userId");
  const userId = identity.userId;

  return withTenant(identity, async (tx) => {
    const [row] = await tx
      .select({
        project: projects,
        property: projectProperties,
        valuation: projectValuations,
      })
      .from(projects)
      .innerJoin(companies, eq(companies.id, projects.companyId))
      .innerJoin(
        projectMembers,
        and(eq(projectMembers.projectId, projects.id), eq(projectMembers.userId, userId))
      )
      .leftJoin(projectProperties, eq(projectProperties.projectId, projects.id))
      .leftJoin(projectValuations, eq(projectValuations.projectId, projects.id))
      .where(eq(projects.id, projectId));

    return row ?? null;
  });
}

// Debt lenders + equity investors for a project's capital stack.
export async function getProjectFinancing(identity: TenantIdentity, projectId: string) {
  if (!identity.userId) throw new Error("getProjectFinancing: identity has no userId");
  const userId = identity.userId;

  return withTenant(identity, async (tx) => {
    const [member] = await tx
      .select({ id: projectMembers.id })
      .from(projectMembers)
      .innerJoin(projects, eq(projects.id, projectMembers.projectId))
      .innerJoin(companies, eq(companies.id, projects.companyId))
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));

    if (!member) return { lenders: [], investors: [] };

    const [lenders, investors] = await Promise.all([
      tx.select().from(projectLenders).where(eq(projectLenders.projectId, projectId)),
      tx.select().from(projectInvestors).where(eq(projectInvestors.projectId, projectId)),
    ]);

    return { lenders, investors };
  });
}

// Categorized renovation line items.
export async function getProjectRehabScope(identity: TenantIdentity, projectId: string) {
  if (!identity.userId) throw new Error("getProjectRehabScope: identity has no userId");
  const userId = identity.userId;

  return withTenant(identity, async (tx) => {
    const [member] = await tx
      .select({ id: projectMembers.id })
      .from(projectMembers)
      .innerJoin(projects, eq(projects.id, projectMembers.projectId))
      .innerJoin(companies, eq(companies.id, projects.companyId))
      .where(and(eq(projectMembers.projectId, projectId), eq(projectMembers.userId, userId)));

    if (!member) return [];

    return tx.select().from(projectRehabItems).where(eq(projectRehabItems.projectId, projectId));
  });
}

// Aggregate profitability metrics.
export async function getProjectAnalysis(identity: TenantIdentity, projectId: string) {
  if (!identity.userId) throw new Error("getProjectAnalysis: identity has no userId");
  const userId = identity.userId;

  return withTenant(identity, async (tx) => {
    const [row] = await tx
      .select({ analysis: projectAnalyses })
      .from(projectAnalyses)
      .innerJoin(projects, eq(projects.id, projectAnalyses.projectId))
      .innerJoin(companies, eq(companies.id, projects.companyId))
      .innerJoin(
        projectMembers,
        and(eq(projectMembers.projectId, projects.id), eq(projectMembers.userId, userId))
      )
      .where(eq(projectAnalyses.projectId, projectId));

    return row?.analysis ?? null;
  });
}
