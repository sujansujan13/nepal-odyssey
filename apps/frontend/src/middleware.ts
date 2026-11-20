import { NextResponse, type NextRequest } from "next/server";

/**
 * Routes that strictly require authentication.
 */
const PROTECTED_ROUTES = ["/dashboard"];

/**
 * Public authentication routes where logged-in users should not linger.
 */
const AUTH_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 0. Stealth Gate: Conceal /superadmin from unauthorized users & crawlers
  // If not logged in or role is not "superadmin", rewrite to /not-found internally.
  // This renders standard 404 without changing the URL, making it impossible to probe route existence.
  if (pathname.startsWith("/superadmin")) {
    const hasSession = request.cookies.has("hasSession");
    const userRole = request.cookies.get("userRole")?.value;

    if (!hasSession || userRole !== "superadmin") {
      return NextResponse.rewrite(new URL("/not-found", request.url));
    }
  }

  // Check the client session indicator synchronized by AuthContext
  const hasSession = request.cookies.has("hasSession");

  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route),
  );
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  // 1. Unauthenticated user trying to access a protected route -> Redirect to /login
  if (isProtectedRoute && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Already authenticated user visiting login/register -> Redirect to /dashboard
  if (isAuthRoute && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

/**
 * Match all app routes except static assets, internal Next.js paths, and images.
 */
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

