import { NextRequest, NextResponse } from "next/server";
import { authenticateApiRequest } from "@/db/auth/authenticateApiRequest";
import { getCompanies } from "@/db/queries/companies";

// DTO — public contract, not the DB row shape. See API_DESIGN.md.
function toCompanyDTO(row: { id: string; name: string; createdAt: Date }) {
  return { id: row.id, name: row.name, createdAt: row.createdAt.toISOString() };
}

/**
 * @openapi
 * /companies:
 *   get:
 *     summary: List companies in the caller's org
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
 *                     $ref: '#/components/schemas/Company'
 *                 nextCursor:
 *                   type: "null"
 *                   description: Pagination not yet implemented — always null. See API_DESIGN.md open questions.
 *               required: [data, nextCursor]
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
export async function GET(req: NextRequest) {
  const auth = await authenticateApiRequest(req);
  if ("error" in auth) return auth.error;

  const rows = await getCompanies(auth.identity);

  return NextResponse.json({
    data: rows.map(toCompanyDTO),
    nextCursor: null, // ponytail: no pagination yet, add when a real org exceeds one page
  });
}
