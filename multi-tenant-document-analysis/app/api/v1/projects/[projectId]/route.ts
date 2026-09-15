import { NextRequest, NextResponse } from "next/server";
import { authenticateApiRequest } from "@/db/auth/authenticateApiRequest";
import { getProjectContainer } from "@/db/queries/projects";

/**
 * @openapi
 * /projects/{projectId}:
 *   get:
 *     summary: Get a project's core details, property specs, and valuation
 *     description: >
 *       Requires the key's synthetic user to hold a project_members grant for
 *       this project — org membership alone is not sufficient.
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
 *               $ref: '#/components/schemas/ProjectDetail'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ projectId: string }> }) {
  const auth = await authenticateApiRequest(req);
  if ("error" in auth) return auth.error;

  const { projectId } = await params;
  const row = await getProjectContainer(auth.identity, projectId);

  if (!row) {
    return NextResponse.json(
      { error: { code: "not_found", message: "Project not found" } },
      { status: 404 }
    );
  }

  const { project, property, valuation } = row;

  return NextResponse.json({
    id: project.id,
    companyId: project.companyId,
    name: project.name,
    status: project.status,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    property: property
      ? {
          streetAddress: property.streetAddress,
          city: property.city,
          state: property.state,
          zip: property.zip,
          apnParcel: property.apnParcel,
          yearBuilt: property.yearBuilt,
          beds: property.beds,
          baths: property.baths,
          sqft: property.sqft,
          propertyType: property.propertyType,
          hoaMonthlyFee: property.hoaMonthlyFee,
          annualTaxes: property.annualTaxes,
        }
      : null,
    valuation: valuation
      ? {
          purchasePriceCents: valuation.purchasePrice,
          asIsValueCents: valuation.asIsValue,
          arvCents: valuation.arv,
          holdingPeriodMonths: valuation.holdingPeriodMonths,
          closingCostsInCents: valuation.closingCostsIn,
          closingCostsOutCents: valuation.closingCostsOut,
          defaultContingencyRate: valuation.defaultContingencyRate,
        }
      : null,
  });
}
