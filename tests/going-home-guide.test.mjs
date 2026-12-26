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
  assert.doesNotMatch(source, /github\.io|<video|going-home-20261006/);
});
test("narrated slides stay in step with the captions, chapters and page weight", () => {
  const time = (text) => Number(text.split(":").reduce((sum, part) => sum * 60 + Number(part), 0).toFixed(3));
  for (const id of ["rulebook", "synopsis"]) {
    const html = readFileSync(join(root, `${id}.html`), "utf8");
    const deck = html.match(/<div class="deck"[\s\S]*?<\/noscript>/)[0];
    const total = Number(deck.match(/data-duration="([\d.]+)"/)[1]);
    const starts = [...deck.matchAll(/data-s="([\d.]+)"/g)].map((m) => Number(m[1]));
    assert.equal(starts[0], 0);
    assert.deepEqual(starts, [...starts].sort((a, b) => a - b), `${id}: scene order`);
    assert.ok(starts.at(-1) < total);
    for (const [, seek] of html.matchAll(/data-seek="([\d.]+)"/g)) assert.ok(starts.includes(Number(seek)), `${id}: chapter ${seek}`);

    const cues = JSON.parse(deck.match(/application\/json">([\s\S]*?)<\/script>/)[1]);
    const vtt = readFileSync(join(root, `media/going-home-20261017/${id}.vtt`), "utf8").replace(/\r/g, "");
    const blocks = vtt.split("\n\n").filter((block) => block.includes("-->")).map((block) => block.trim().split("\n"));
    assert.deepEqual(cues.map((cue) => cue[2]), blocks.map((lines) => lines.slice(1).join(" ")));
    assert.deepEqual(cues.map((cue) => cue[0]), blocks.map((lines) => time(lines[0].split(" --> ")[0])));

    assert.doesNotMatch(html, /<video id="guide-video"/);
    const files = new Set([...deck.matchAll(/src="(slides\/[^"?]+)/g)].map((m) => m[1]));
    const bytes = [...files].reduce((sum, file) => sum + readFileSync(join(root, file)).length, 0);
    assert.ok(bytes < 2.5 * 1024 * 1024, `${id}: ${bytes} bytes`);
  }
});
