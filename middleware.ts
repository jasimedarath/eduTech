import { NextResponse, type NextRequest } from "next/server";

const protectedPrefixes = ["/teacher", "/student", "/admin", "/super-admin", "/onboarding"];

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const hasSession = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-") && cookie.name.includes("-auth-token"));

  if (protectedPrefixes.some((prefix) => pathname.startsWith(prefix)) && !hasSession) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname === "/login" && hasSession) {
    return NextResponse.redirect(new URL("/onboarding", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/teacher/:path*", "/student/:path*", "/admin/:path*", "/super-admin/:path*", "/onboarding/:path*"],
};
