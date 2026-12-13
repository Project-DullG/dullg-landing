import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/practice/ai-office", destination: "/practice/ai-office.html" },
      { source: "/games/ulleung-marble", destination: "/ulleung-marble/index.html" },
      { source: "/games/wallbreak", destination: "/wallbreak/index.html" },
    ];
  },
  devIndicators: false,
  async headers() {
    return [
      ...["/practice/ai-office", "/practice/ai-office.html"].map((source) => ({
        source,
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      })),
      {
        source: "/speaking/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/english/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store, max-age=0" }],
      },
    ];
  },
  outputFileTracingIncludes: {
    "/speaking/assets/*": ["./private-assets/speaking/**/*"],
    "/opengraph-image": ["./public/fonts/english-journal-og-bold.ttf"],
  },
  turbopack: {
    root: projectRoot,
  },
};

export default createNextIntlPlugin("./i18n/request.ts")(nextConfig);
