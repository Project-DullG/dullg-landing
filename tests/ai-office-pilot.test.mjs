import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const html = readFileSync(new URL('../public/practice/ai-office.html', import.meta.url), 'utf8').replaceAll('\r\n', '\n');

test('office pilot ships only the two participant packs, without assessment files', () => {
  const pack = JSON.parse(html.split(',PACK=')[1].split(',TEMPLATE=')[0]);
  const pages = JSON.parse(html.split('const VIEWS=')[1].split(',REQUEST=')[0]);
  assert.deepEqual(Object.keys(pack), ['T', 'N']);
  assert.equal(Object.keys(pages).length, 18);
  assert.ok(Object.keys(pages).every((file) => /^[TN]\d\d-[12]$/.test(file)));
  for (const [name, count] of [['T', 6], ['N', 7]]) {
    const inputs = Object.keys(pack[name]);
    const pdfs = inputs.filter((p) => p.endsWith('.pdf'));
    assert.deepEqual(inputs.filter((p) => !pdfs.includes(p)).sort(), ['업체명부.csv', '입력목록.csv', '제출예정.csv'].sort());
    assert.equal(pdfs.length, count);
    for (const pdf of pdfs) {
      assert.equal(pdf[0], name);
      assert.ok(Buffer.from(pack[name][pdf], 'base64').subarray(0, 5).equals(Buffer.from('%PDF-')));
    }
  }
  assert.doesNotMatch(html, /[AB]\d\d_2026-\d\d-\d\d\.pdf|정답\.csv|강사용_기준결과/);
});

test('practice page is unlisted and runs a single local script, with outbound requests blocked', () => {
  assert.match(html, /name="robots" content="noindex,nofollow,noarchive"/);
  assert.match(html, /connect-src 'none'/);
  assert.doesNotMatch(html, /<script\s+src=|\bfetch\(|XMLHttpRequest|sendBeacon\(/);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  const hash = createHash('sha256').update(scripts[0][1]).digest('base64');
  assert.ok(html.includes(`script-src 'sha256-${hash}'`));
});