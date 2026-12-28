import { verifySessionToken } from "@/lib/session";
import { NextRequest, NextResponse } from "next/server";

/**
 * Shodenza Route Protection Middleware
 *
 * Enforces role-based access control (RBAC) on dashboard routes based on the
 * HMAC-signed session token (see src/lib/session.ts) — never on the plain
 * `shodenza-auth-role` cookie alone, since that cookie is client-settable and
 * proves nothing on its own. It's kept only as a fast client-side UI hint.
 * Protects admin-only API endpoints (/api/seed).
 * Adds security headers to every response.
 */

// Routes that require authentication (any role)
const PROTECTED_PREFIXES = ["/dashboard"];

// Role-specific route access
const ROLE_ROUTES: Record<string, string[]> = {
  farmer: ["/dashboard/farmer"],
  fpo: ["/dashboard/fpo"],
  lab: ["/dashboard/lab"],
  manufacturer: ["/dashboard/manufacturer"],
  consumer: ["/dashboard/consumer"],
  admin: [
    "/dashboard/admin",
    "/dashboard/farmer",
    "/dashboard/fpo",
    "/dashboard/lab",
    "/dashboard/manufacturer",
    "/dashboard/consumer",
  ],
};

// Admin-only API routes
const ADMIN_API_ROUTES = ["/api/seed"];

// Public pages that don't need auth (for documentation)
// const PUBLIC_PATHS = [
//   "/", "/about", "/technology", "/verify",
//   "/ai-quality", "/login", "/demo", "/chat",
// ];

function addSecurityHeaders(response: NextResponse): NextResponse {
  // Prevent MIME-type sniffing
  response.headers.set("X-Content-Type-Options", "nosniff");
  // Prevent clickjacking
  response.headers.set("X-Frame-Options", "DENY");
  // Referrer policy
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  // Permissions policy
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(self), payment=()",
  );
  // Remove server identification
  response.headers.delete("X-Powered-By");
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // --- Security headers for all routes ---
  const response = NextResponse.next();
  addSecurityHeaders(response);

  const sessionCookie = request.cookies.get("shodenza-session")?.value;
  const session = sessionCookie ? await verifySessionToken(sessionCookie) : null;

  // --- Protect admin-only API routes ---
  if (ADMIN_API_ROUTES.some((route) => pathname.startsWith(route))) {
    if (!session || session.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden: Admin access required" },
        { status: 403 },
      );
    }
  }

  // --- Protect dashboard routes ---
  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (isProtected) {
    if (!session) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // IoT dashboard is accessible by all authenticated users
    if (pathname.startsWith("/dashboard/iot")) {
      return addSecurityHeaders(NextResponse.next());
    }

    // Role-based access control, based on the verified session — not the
    // unsigned role cookie.
    const userRole = session.role;
    const allowedRoutes = ROLE_ROUTES[userRole] || [];
    const hasAccess = allowedRoutes.some((route) => pathname.startsWith(route));

    if (!hasAccess) {
      const defaultDashboard =
        userRole === "admin" ? "/dashboard/admin" : `/dashboard/${userRole}`;
      return NextResponse.redirect(new URL(defaultDashboard, request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    // Match all routes except static files, _next, and API routes (except protected ones)
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
