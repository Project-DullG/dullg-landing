import sourceOnlyPaths from "./source-only.json" with { type: "json" };

export function localizedPath(href: string, locale: string) {
  if (
    !href.startsWith("/") ||
    href.startsWith("//") ||
    /^\/(?:api|assets|_next|speaking|logout)(?:\/|$)/.test(href) ||
    /\.[a-z0-9]+(?:[?#]|$)/i.test(href)
  )
    return href;
  const path = href.replace(/^\/en(?=\/|[?#]|$)/, "") || "/";
  if (sourceOnlyPaths.includes(path.split(/[?#]/)[0])) return path;
  return locale === "en" ? `/en${path === "/" ? "" : path}` : path;
}
