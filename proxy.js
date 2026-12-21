import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Quick check before a page loads: no session cookie means go to login.
// (The real role check happens on the server inside each dashboard page.)
export function proxy(request) {
  const hasSession = getSessionCookie(request);
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard") && !hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if ((pathname === "/login" || pathname === "/register") && hasSession) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/register"],
};
