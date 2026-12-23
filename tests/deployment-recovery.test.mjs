import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

test("the studio course band keeps its rulebook cover in a fixed grid column", async () => {
  const css = await readFile("styles/pages/home.css", "utf8");
  assert.match(
    css,
    /\.brand-education-band\s*\{[^}]*display: grid;[^}]*grid-template-columns: 112px minmax\(0, 1fr\) auto;/,
  );
  assert.match(css, /\.brand-education-band > img\s*\{[^}]*width: 100%;[^}]*height: auto;/);
});

test("English home and studio preserve the films, course, and retired-content boundaries", async () => {
  for (const prefix of ["", "en/"]) {
    const home = await readFile(`.test-output/pages/${prefix}index.html`, "utf8");
    const studio = await readFile(`.test-output/pages/${prefix}studio.html`, "utf8");
    const episode = await readFile(`.test-output/pages/${prefix}episode.html`, "utf8");
    assert.ok(studio.includes("project-dullg-brand-film-v1.mp4"));
    assert.ok(studio.indexOf('id="brand-works-title"') < studio.indexOf('id="brand-film-title"'));
    assert.ok(studio.includes("academy-remake/cover.webp"));
    assert.ok(home.includes('id="english-title"'));
    assert.ok(home.includes("/assets/english/bookshop.webp"));
    assert.ok(home.includes(`href="/${prefix}studio"`));
    assert.ok(!home.includes("two-keys-trailer-v8.mp4"));
    assert.ok(episode.includes("going-home-20261006/intro.mp4"));
    assert.ok(!episode.includes("two-keys-trailer-v8.mp4"));
    assert.ok(episode.includes("academy-remake/yoonjiwon.webp"));
    assert.ok(!home.includes('href="/games/tide-room"'));
    assert.ok(!home.includes('href="/games/discharge-day"'));
    assert.ok(home.includes('href="/speaking"'));
  }
});

test("source-only games have no fictional English sitemap entries", async () => {
  const xml = await readFile(".test-output/pages/sitemap.xml.body", "utf8");
  for (const slug of ["ulleung-marble", "wallbreak"]) {
    assert.ok(xml.includes(`/games/${slug}`));
    assert.ok(!xml.includes(`/en/games/${slug}`));
  }
  assert.ok(!xml.includes("/speaking"));
  for (const file of [
    "app/speaking/api/access/route.ts",
    "app/speaking/api/study/route.ts",
    "app/speaking/assets/[...path]/route.ts",
    "public/wallbreak/index.html",
  ])
    await access(file);
});
