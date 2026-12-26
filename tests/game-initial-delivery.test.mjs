import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
const text = async file => (await readFile(file, 'utf8')).replace(/\r\n/g, '\n');
const sha = data => createHash('sha256').update(data).digest('hex');

test('Wallbreak requests lighter title art at original dimensions, with matched cache version', async () => {
  const root = 'public/wallbreak/';
  const js = await text(root + 'game.js');
  const html = await text(root + 'index.html');
  assert.ok(html.includes(`game.js?v=${sha(js).slice(0, 12)}`));
  let originalBytes = 0, servedBytes = 0;
  for (const file of ['chapters/forest1-v1', 'title-rift-v1', 'wall-impact-v1']) {
    const prefix = `assets/art/${file}`;
    assert.ok(js.includes(`"${prefix}.webp"`));
    assert.ok(!js.includes(`"${prefix}.png"`));
    const original = await readFile(root + prefix + '.png'), served = await readFile(root + prefix + '.webp');
    const a = await sharp(original).metadata(), b = await sharp(served).metadata();
    assert.equal(a.width, b.width); assert.equal(a.height, b.height);
    assert.equal(a.hasAlpha,b.hasAlpha);
    originalBytes += original.byteLength; servedBytes += served.byteLength;
  }
  assert.ok(servedBytes < originalBytes / 2);
  assert.ok(!js.includes('.png'));
  const art = await readdir(root + 'assets/art', { recursive: true });
  for (const name of art.filter(name => name.endsWith('.png')))
    assert.ok(art.includes(name.replace(/\.png$/, '.webp')), name);
});
test('Marble keeps direct play and index versions while deferring only the below-fold map', async () => {
  const root = 'public/ulleung-marble/';
  const js = await text(root + 'tabletop/v07/product.mjs');
  const html = await text(root + 'index.html');
  const manifest = JSON.parse(await text('docs/ulleung-marble-files.json'));
  assert.ok(html.includes(`product.mjs?v=${sha(js).slice(0, 12)}`));
  for (const [filename, data] of [['index.html', html], ['tabletop/v07/product.mjs', js]]) {
    assert.equal(manifest.find(x => x.path === filename).sha256, sha(data));
  }
  assert.ok(js.includes('mountJourneyWhenNear('));
  assert.ok(html.includes('/ulleung-marble/race/index.html'));
  assert.ok(html.includes('id="try"'));
  assert.ok(js.includes("video.play()"));
});
