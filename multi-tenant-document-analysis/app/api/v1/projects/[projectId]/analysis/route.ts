import { NextRequest, NextResponse } from "next/server";
import { authenticateApiRequest } from "@/db/auth/authenticateApiRequest";
import { getProjectAnalysis } from "@/db/queries/projects";

/**
 * @openapi
 * /projects/{projectId}/analysis:
 *   get:
 *     summary: Get a project's aggregate profitability metrics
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
 *               $ref: '#/components/schemas/Analysis'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         description: No analysis exists yet for this project (valid state, not an error)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  const auth = await authenticateApiRequest(req);
  if ("error" in auth) return auth.error;

  const { projectId } = await params;
  const analysis = await getProjectAnalysis(auth.identity, projectId);

  if (!analysis) {
    return NextResponse.json(
      { error: { code: "not_found", message: "No analysis exists yet for this project" } },
      { status: 404 }
    );
  }

  return NextResponse.json({
    requiredFundingTotalCents: analysis.requiredFundingTotal,
    projectedProfitCents: analysis.projectedProfit,
    projectedRoi: analysis.projectedRoi,
    annualizedReturn: analysis.annualizedReturn,
  });
}
