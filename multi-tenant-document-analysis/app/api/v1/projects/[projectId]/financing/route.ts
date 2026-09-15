import { NextRequest, NextResponse } from "next/server";
import { authenticateApiRequest } from "@/db/auth/authenticateApiRequest";
import { getProjectFinancing } from "@/db/queries/projects";

/**
 * @openapi
 * /projects/{projectId}/financing:
 *   get:
 *     summary: Get a project's lenders and investors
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
 *                 lenders:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Lender'
 *                 investors:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Investor'
 *               required: [lenders, investors]
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  const auth = await authenticateApiRequest(req);
  if ("error" in auth) return auth.error;

  const { projectId } = await params;
  const { lenders, investors } = await getProjectFinancing(auth.identity, projectId);

  return NextResponse.json({
    lenders: lenders.map((l) => ({
      id: l.id,
      lenderName: l.lenderName,
      lenderType: l.lenderType,
      loanAmountCents: l.loanAmount,
      interestRate: l.interestRate,
      pointsOrigination: l.pointsOrigination,
      termMonths: l.termMonths,
      position: l.position,
    })),
    investors: investors.map((i) => ({
      id: i.id,
      investorName: i.investorName,
      equityCommittedCents: i.equityCommitted,
      equitySharePercentage: i.equitySharePercentage,
      preferredReturnRate: i.preferredReturnRate,
    })),
  });
}
