import { NextRequest, NextResponse } from "next/server";
import { authenticateApiRequest } from "@/db/auth/authenticateApiRequest";
import { getCompanyById } from "@/db/queries/companies";

/**
 * @openapi
 * /companies/{companyId}:
 *   get:
 *     summary: Get a company by ID
 *     parameters:
 *       - name: companyId
 *         in: path
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Company'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
export async function GET(req: NextRequest, { params }: { params: Promise<{ companyId: string }> }) {
  const auth = await authenticateApiRequest(req);
  if ("error" in auth) return auth.error;

  const { companyId } = await params;
  const company = await getCompanyById(auth.identity, companyId);

  if (!company) {
    return NextResponse.json(
      { error: { code: "not_found", message: "Company not found" } },
      { status: 404 }
    );
  }

  return NextResponse.json({
    id: company.id,
    name: company.name,
    createdAt: company.createdAt.toISOString(),
  });
}
