import { NextRequest, NextResponse } from "next/server";
import { authenticateApiRequest } from "@/db/auth/authenticateApiRequest";
import { getWorkspaceProjects } from "@/db/queries/projects";

/**
 * @openapi
 * /projects:
 *   get:
 *     summary: List projects in a company
 *     description: >
 *       projects has no org_id of its own (isolation flows through companies) —
 *       there is no query for "all projects in an org" without specifying a
 *       company. See API_DESIGN.md open questions.
 *     parameters:
 *       - name: companyId
 *         in: query
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ProjectSummary'
 *                 nextCursor: { type: "null" }
 *               required: [data, nextCursor]
 *       400:
 *         description: Missing companyId query param
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
export async function GET(req: NextRequest) {
  const auth = await authenticateApiRequest(req);
  if ("error" in auth) return auth.error;

  const companyId = req.nextUrl.searchParams.get("companyId");
  if (!companyId) {
    return NextResponse.json(
      { error: { code: "bad_request", message: "companyId query param is required" } },
      { status: 400 }
    );
  }

  const rows = await getWorkspaceProjects(auth.identity, companyId);

  return NextResponse.json({
    data: rows.map((row) => ({ id: row.id, name: row.name, status: row.status })),
    nextCursor: null, // ponytail: no pagination yet, add when a real company exceeds one page
  });
}
