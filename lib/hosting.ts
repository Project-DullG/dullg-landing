import { isIP } from "node:net";

// Where the server runs decides which proxy headers can be believed.
// Vercel behaviour is unchanged. Firebase App Hosting runs the standalone Next server, whose
// request.url carries the bind address (0.0.0.0:8080) instead of the public one.
type Env = Record<string, string | undefined>;

export function onFirebaseHosting(env: Env = process.env) {
  // K_SERVICE is reserved by Cloud Run; FIREBASE_CONFIG is filled in by App Hosting.
  return env.VERCEL !== "1" && !!env.K_SERVICE && !!env.FIREBASE_CONFIG;
}

const HOST = /^(?:[a-z0-9.-]+|\[[a-f0-9:.]+\])(?::\d{1,5})?$/i;

/** Request URL as the visitor sees it. A cross-site form or fetch cannot set these headers. */
export function publicRequestUrl(request: Request, env: Env = process.env): string {
  if (!onFirebaseHosting(env)) return request.url;
  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host");
  if (!host || host.length > 255 || !HOST.test(host)) return request.url;
  try {
    const { pathname, search } = new URL(request.url);
    return new URL(`https://${host}${pathname}${search}`).href;
  } catch {
    return request.url;
  }
}

export function publicRequestHost(request: Request, env: Env = process.env): string | null {
  if (!onFirebaseHosting(env)) return request.headers.get("host");
  return new URL(publicRequestUrl(request, env)).host;
}

/** Visitor address from the header the current platform overwrites, or null when none is trusted. */
export function trustedClientIp(request: Request, env: Env = process.env): string | null {
  // https://vercel.com/docs/headers/request-headers#x-forwarded-for
  const value =
    env.VERCEL === "1"
      ? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
      : onFirebaseHosting(env)
        ? request.headers.get("x-fah-client-ip")?.trim()
        : undefined;
  return value && isIP(value) ? value.toLowerCase() : null;
}
