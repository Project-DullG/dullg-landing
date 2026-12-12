import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readReviewFile } from "../lib/episode-review-file.ts";

const page = (name) =>
  readFile(new URL("../.test-output/pages/" + name + ".html", import.meta.url), "utf8");

for (const lang of ["", "en/"]) {
  test("public reasoning stays separate from the host desk: /" + lang + "episode", async () => {
    const html = await page(lang + "episode");
    assert.equal(html.match(/id="reasoning"/g)?.length, 1);
    assert.ok(html.indexOf('id="reasoning"') < html.indexOf('id="episode-deadline-title"'));
    assert.ok(html.includes('href="#reasoning"'));
    assert.ok(!html.includes("/episode/review"));
    assert.ok(!html.includes('type="file"'));
    assert.ok(html.includes(lang ? "What happened at 7:10?" : "7시 10분, 무슨 일이 있었을까요?"));
    assert.ok((await page(lang + "academy")).includes('href="/' + lang + 'episode#reasoning"'));
  });
}

test("review reader refuses unknown files, including a same-length substitute", async () => {
  assert.equal(await readReviewFile(new Blob(["not a review"])), null);
  assert.equal(await readReviewFile(new Blob([new Uint8Array(409937)])), null);
});
