import { verifySessionToken, type SessionPayload } from "@/lib/session";
import type { NextRequest } from "next/server";

/** Verify the signed session cookie on a route handler request. Returns null if absent/invalid — never trusts the unsigned role cookie. */
export async function getSessionUser(
  request: NextRequest,
): Promise<SessionPayload | null> {
  const token = request.cookies.get("shodenza-session")?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function requireRole(
  session: SessionPayload | null,
  allowedRoles: string[],
): { ok: true } | { ok: false; status: number; error: string } {
  if (!session) {
    return { ok: false, status: 401, error: "Authentication required" };
  }
  if (!allowedRoles.includes(session.role)) {
    return {
      ok: false,
      status: 403,
      error: `Forbidden: requires role ${allowedRoles.join(" or ")}`,
    };
  }
  return { ok: true };
}
