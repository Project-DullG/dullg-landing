import { NextRequest, NextResponse } from "next/server";
import sourceOnlyPaths from "./lib/i18n/source-only.json";
import { loginPath } from "./lib/auth-navigation";

export function proxy(request: NextRequest) {
  const session = request.cookies.get("session")?.value;
  const originalPath = request.nextUrl.pathname;
  const prefixedEnglish = originalPath === "/en" || originalPath.startsWith("/en/");
  // Preserve the locale if Next processes the internally rewritten path again.
  // This header affects language only; authorization still uses the session cookie.
  const english = prefixedEnglish || request.headers.get("x-dullg-locale") === "en";
  const pathname = prefixedEnglish ? originalPath.slice(3) || "/" : originalPath;
  if (prefixedEnglish && sourceOnlyPaths.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    return NextResponse.redirect(url);
  }
  const destination = (path: string) => new URL(`${english ? "/en" : ""}${path}`, request.url);

  // Protect /dashboard routes
  if ((pathname === "/dashboard" || pathname.startsWith("/dashboard/")) && !session) {
    return NextResponse.redirect(destination(loginPath(`${pathname}${request.nextUrl.search}`)));
  }

  // /login verifies the actual session on the server. A stale cookie must
  // display the login form instead of bouncing back into /dashboard.

  // Pass pathname to server components via header (for role-based redirects in layout)
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  requestHeaders.set("x-dashboard-return-path", `${pathname}${request.nextUrl.search}`);
  requestHeaders.set("x-dullg-locale", english ? "en" : "ko");
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  const response = prefixedEnglish
    ? NextResponse.rewrite(url, { request: { headers: requestHeaders } })
    : NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Language", english ? "en" : "ko");
  if (pathname === "/episode/review" || pathname.startsWith("/episode/review/")) {
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("Content-Security-Policy", "frame-ancestors 'none'; base-uri 'none'; object-src 'none'; frame-src 'self' about:");
  }
  return response;
}

export const config = {
  matcher: ["/((?!api|_next|assets|speaking|.*\\..*).*)"],
};
