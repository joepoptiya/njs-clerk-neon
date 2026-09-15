import { NextRequest, NextResponse } from "next/server";
import { authenticateApiRequest } from "@/db/auth/authenticateApiRequest";
import { getProjectRehabScope } from "@/db/queries/projects";

/**
 * @openapi
 * /projects/{projectId}/rehab-scope:
 *   get:
 *     summary: Get a project's itemized rehab scope
 *     parameters:
 *       - name: projectId
 *         in: path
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
 *                     $ref: '#/components/schemas/RehabItem'
 *               required: [data]
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  const auth = await authenticateApiRequest(req);
  if ("error" in auth) return auth.error;

  const { projectId } = await params;
  const items = await getProjectRehabScope(auth.identity, projectId);

  return NextResponse.json({
    data: items.map((item) => ({
      id: item.id,
      category: item.category,
      itemName: item.itemName,
      estimatedCostCents: item.estimatedCost,
      actualCostCents: item.actualCost,
    })),
  });
}
