import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = dirname(fileURLToPath(import.meta.url));

const SIGN_IN_HOST = ["dullg-landing-one", "vercel", "app"].join(".");

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // 인쇄된 룰북 QR이 도착하는 안내 화면. 상대 주소를 쓰므로 index.html까지 붙인다.
      { source: "/guide/going-home", destination: "/guide/going-home/index.html", permanent: false },
      // TEMPORARY: Google sign-in only accepts the old address until twisdom.co.kr is added to
      // Firebase Authentication > Settings > Authorized domains. Remove this block afterwards.
      ...["/login", "/en/login", "/dashboard/:path*", "/en/dashboard/:path*", "/team/:path*", "/speaking"].map(
        (source) => ({
          source,
          has: [{ type: "host" as const, value: "twisdom.co.kr" }],
          destination: `https://${SIGN_IN_HOST}${source}`,
          permanent: false,
        }),
      ),
    ];
  },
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
      // Downloaded once and never edited in place: new fonts get new file names.
      {
        source: "/fonts/google/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Pictures, sound and video. An hour keeps replacements visible the same day.
      ...["/assets", "/guide", "/student-games", "/ulleung-marble", "/wallbreak"].map((root) => ({
        source: `${root}/:path*.:ext(webp|png|jpg|jpeg|mp4|m4a|mp3|woff2|ttf|glb)`,
        headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
      })),
      {
        source: "/guide/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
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
