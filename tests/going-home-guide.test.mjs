import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import test from "node:test";

const root = "public/guide/going-home";
const pages = readdirSync(root).filter((name) => name.endsWith(".html"));

test("printed QR guide keeps every page the old address had", () => {
  for (const name of ["index", "intro", "cards", "synopsis", "rulebook", "print-rulebook", "score", "quiz", "endings", "story", "ending-a", "ending-b", "ending-c", "ending-d", "ending-e"])
    assert.ok(pages.includes(`${name}.html`), name);
});

test("guide links, media and anchors resolve inside this site", () => {
  for (const page of pages) {
    const html = readFileSync(join(root, page), "utf8");
    assert.doesNotMatch(html, /project-dullg\.github\.io|vercel\.app/, page);
    for (const [, raw] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
      if (/^(https?:|data:|mailto:)/.test(raw) || raw === "/") continue;
      const [path, hash] = raw.replace(/\?[^#]*/, "").split("#");
      if (path.startsWith("/")) {
        if (path.startsWith("/assets/")) assert.ok(existsSync(join("public", path)), `${page}: ${raw}`);
        continue;
      }
      const file = path ? normalize(join(dirname(join(root, page)), path)) : join(root, page);
      assert.ok(existsSync(file), `${page}: ${raw}`);
      if (hash && file.endsWith(".html")) assert.match(readFileSync(file, "utf8"), new RegExp(`id="${hash}"`), `${page}: ${raw}`);
    }
  }
});

test("academy page points at the guide on this site", () => {
  const source = readFileSync("components/remake-guide.tsx", "utf8");
  assert.match(source, /\/guide\/going-home\/\$\{guide\.id\}\.html/);
  assert.doesNotMatch(source, /github\.io/);
});