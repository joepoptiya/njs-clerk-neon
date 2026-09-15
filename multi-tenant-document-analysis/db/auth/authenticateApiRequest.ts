import { NextRequest, NextResponse } from "next/server";
import { resolveApiKey } from "@/db/auth/resolveApiKey";
import type { TenantIdentity } from "@/db";

// Shared entry point for every app/api/v1/* route: extracts the bearer
// token, resolves it to a TenantIdentity, or returns the 401 response to
// send back. Never distinguishes "missing" vs "invalid" vs "revoked" in the
// response — same reasoning as resolveApiKey.
export async function authenticateApiRequest(
  req: NextRequest
): Promise<{ identity: TenantIdentity } | { error: NextResponse }> {
  const authHeader = req.headers.get("authorization");
  const rawKey = authHeader?.match(/^Bearer\s+(.+)$/)?.[1];

  if (!rawKey) {
    return {
      error: NextResponse.json(
        { error: { code: "unauthorized", message: "Missing or malformed Authorization header" } },
        { status: 401 }
      ),
    };
  }

  const identity = await resolveApiKey(rawKey);

  if (!identity) {
    return {
      error: NextResponse.json(
        { error: { code: "unauthorized", message: "Invalid API key" } },
        { status: 401 }
      ),
    };
  }

  return { identity };
}
