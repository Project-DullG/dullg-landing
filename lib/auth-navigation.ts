const DASHBOARD_ROOT = "/dashboard";
const STUDENT_GAME_RETURN_PATHS = new Set([
  "/student-games/index.html",
  "/student-games/island-snap/index.html",
  "/student-games/missing-log/index.html",
  "/student-games/island-market/index.html",
]);

/** Only accept canonical, same-site return URLs for the supported sign-in flows. */
export function normalizeDashboardReturnPath(value: unknown): string | null {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\s\u0000-\u001f\u007f#]/.test(value)
  ) {
    return null;
  }

  const rawPathname = value.split("?")[0];
  // Encoded separators/dot segments (including double encoding) must never
  // change the route after this permission check. Dashboard route IDs are plain.
  if (rawPathname.includes("%") || rawPathname.includes("//")) return null;

  const url = new URL(value, "https://login-return.invalid");
  if (url.origin !== "https://login-return.invalid" || url.pathname !== rawPathname) {
    return null;
  }

  const pathname = rawPathname.replace(/^\/en(?=\/|$)/, "");
  // Static game pages have no /en aliases. Only the four exact public files qualify.
  const studentGameReturn = rawPathname === pathname && STUDENT_GAME_RETURN_PATHS.has(pathname);
  // A return destination, not a permission. The inbox checks the verified team email itself.
  if (pathname === "/team/inquiries") return pathname;
  if (
    pathname !== DASHBOARD_ROOT &&
    !pathname.startsWith(`${DASHBOARD_ROOT}/`) &&
    !isEnglishReturnPath(pathname) &&
    !studentGameReturn
  ) {
    return null;
  }

  // The login page's locale supplies /en on redirect, so never duplicate it.
  return `${pathname}${url.search}`;
}

/** Public game returns may be used by sign-in and sign-out without granting dashboard access. */
export function normalizeStudentGameReturnPath(value: unknown): string | null {
  const normalized = normalizeDashboardReturnPath(value);
  return normalized && STUDENT_GAME_RETURN_PATHS.has(normalized.split("?")[0])
    ? normalized
    : null;
}

function isEnglishReturnPath(pathname: string) {
  return (
    pathname === "/english" ||
    pathname === "/english/library" ||
    pathname === "/english/community" ||
    pathname === "/english/review" ||
    pathname === "/english/about" ||
    pathname === "/english/courses" ||
    pathname === "/english/journal" ||
    /^\/english\/(?:play|practice)\/[a-z0-9-]{1,80}$/.test(pathname)
  );
}

function isRouteWithin(pathname: string, root: string) {
  return pathname === root || pathname.startsWith(`${root}/`);
}

export function dashboardPathAllowedForRole(path: unknown, role: unknown): boolean {
  const normalized = normalizeDashboardReturnPath(path);
  if (!normalized) return false;
  const pathname = normalized.split("?")[0];
  if (pathname === "/team/inquiries" || isEnglishReturnPath(pathname) || STUDENT_GAME_RETURN_PATHS.has(pathname)) return true;
  // The registration page explains wrong-account sign-ins and checks ownership.
  if (pathname === "/dashboard/register" || pathname === "/dashboard/notebook") return true;
  if (role === "owner") return true;
  if (role === "student") {
    return isRouteWithin(pathname, "/dashboard/my") || isRouteWithin(pathname, "/dashboard/link");
  }
  return pathname === "/dashboard/my" || isRouteWithin(pathname, "/dashboard/link");
}

export function postLoginPath(role: unknown, requestedPath: unknown): string {
  const normalized = normalizeDashboardReturnPath(requestedPath);
  if (normalized && dashboardPathAllowedForRole(normalized, role)) return normalized;
  if (role === "owner") return DASHBOARD_ROOT;
  return "/dashboard/notebook";
}

export function loginPath(requestedPath: unknown): string {
  const normalized = normalizeDashboardReturnPath(requestedPath);
  return normalized ? `/login?next=${encodeURIComponent(normalized)}` : "/login";
}
