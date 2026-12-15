import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("academy explains the Korean and English card mix for three English levels", async () => {
  const page = await read(".test-output/pages/academy.html");
  assert.match(page, /id="card-levels"/);
  for (const text of ["영어 카드는 몇 장 쓸까요?", "1단계", "2단계", "3단계", "영어 4장", "한국어 12장", "영어 9장", "한국어 7장", "영어 15장", "한국어 1장"]) {
    assert.ok(page.includes(text), text);
  }
  const english = await read(".test-output/pages/en/academy.html");
  const section = english.match(/<section[^>]*id="card-levels"[^]*?<\/section>/)?.[0];
  assert.ok(section);
  assert.doesNotMatch(section, /[가-힣]/);
});

test("every level uses 16 cards made of 12 item cards and 4 shared cards", async () => {
  const source = await read("components/remake-guide.tsx");
  const counts = [...source.matchAll(/english: "영어 (\d+)장",\s*korean: "한국어 (\d+)장"/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.deepEqual(counts, [[4, 12], [9, 7], [15, 1]]);
  for (const [en, ko] of counts) assert.equal(en + ko, 16);
});
