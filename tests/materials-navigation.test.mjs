import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("shows one direct reading entry per course instead of file menus", async () => {
  const html = await readFile(new URL("../.test-output/pages/materials.html", import.meta.url), "utf8");
  const ecotourism = await readFile(
    new URL("../.test-output/pages/materials/ulleung-ecotourism-ai.html", import.meta.url),
    "utf8",
  );
  assert.equal((html.match(/class="course-row"/g) || []).length, 6);
  assert.match(html, /href="\/materials\/ai-office"/);
  assert.match(html, /href="\/materials\/ulleung-high-lesson-4"/);
  assert.match(html, /href="\/materials\/modoo-startup"/);
  assert.match(html, /href="\/materials\/ulleung-high-lesson-2"/);
  assert.doesNotMatch(html, /<details|자료 5개|boardgame\.html|class\.html|prompt-guide\.html/);
  assert.match(html, /href="\/materials\/ulleung-ecotourism-ai"/);
  assert.match(html, /href="\/materials\/ulleung-high-living-lab"/);
  assert.match(ecotourism, /href="https:\/\/kanghoon1204.github.io\/ulleung-ecotourism-edu\/"/);
});

test("lists the document intake practice as an education resource without certification claims", async () => {
  const page = await readFile(new URL("../.test-output/pages/materials/ai-office.html", import.meta.url), "utf8");
  assert.match(page, /href="\/practice\/ai-office"/);
  assert.match(page, /서류 6건으로 실습 시작하기/);
  assert.match(page, /실무 과제/);
  assert.match(page, /실무 점검/);
  assert.match(page, /맥락 이해 코스/);
  assert.match(page, /논리 경로 예제/);
  assert.match(page, /단체·기업 수업 문의/);
  assert.doesNotMatch(page, /자격증?|검정|등록\s*예정|합격|인증|취득|공인/);
  assert.doesNotMatch(page.match(/<main[^]*?<\/main>/)[0], /머더|미스터리|추리 게임|보드게임/);

  const english = await readFile(new URL("../.test-output/pages/en/materials/ai-office.html", import.meta.url), "utf8");
  assert.match(english, /Workplace task/);
  assert.match(english, /pilot workbook/);
  assert.match(english, /Class schedule and group inquiries/);
  assert.doesNotMatch(english, /\b(?:certification|certified|qualification|accredited|exam|examination)\b/i);
  for (const html of [page, english]) {
    assert.match(html, /href="#classes"/);
    assert.match(html, /<section id="classes"[^>]*>[^]*?href="mailto:[^"]+"/);
  }
});
