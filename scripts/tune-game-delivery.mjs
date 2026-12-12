// Reapply the small delivery overlay after replacing either independent game export.
// Run from the repository root: node scripts/tune-game-delivery.mjs --marble | --wallbreak
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const hash = data => createHash('sha256').update(data).digest('hex');
const readText = async file => (await readFile(file, 'utf8')).replace(/\r\n/g, '\n');
function replaceOnce(text, before, after) {
  if (text.includes(after) && !text.includes(before)) return text;
  if (text.split(before).length !== 2) throw Error(`Export changed; review before patching: ${before}`);
  return text.replace(before, after);
}
async function patchMarble() {
  const root = 'public/ulleung-marble';
  const productModule = 'tabletop/v07/product.mjs';
  const index = 'index.html';
  const manifestPath = 'docs/ulleung-marble-files.json';
  const manifest = JSON.parse(await readText(manifestPath));
  let js = await readText(join(root, productModule));
  const importLine = `import {mountJourneyWhenNear} from '/game-delivery/near-journey.mjs';\n`;
  js = replaceOnce(js, 'mountJourneyDemo(data);mountFoodCompetition(data);',
    "mountJourneyWhenNear(document.querySelector('#journey-demo'),()=>mountJourneyDemo(data));mountFoodCompetition(data);");
  if (!js.startsWith(importLine)) js = importLine + js;
  const html = await readText(join(root, index));
  const script = /(\/tabletop\/v07\/product\.mjs\?v=)[^"&]+/g;
  if ([...html.matchAll(script)].length !== 1) throw Error('Review product entry before upgrading.');
  for (const [rel, text] of [[productModule, js], [index, html.replace(script, (_, prefix) => `${prefix}${hash(js).slice(0,12)}`)]]) {
    const entry = manifest.find(row => row.path === rel || row.path.replaceAll('\\','/') === rel);
    if (!entry) throw Error(`Missing manifest entry: ${rel}`);
    await writeFile(join(root, rel), text);
    entry.bytes = Buffer.byteLength(text); entry.sha256 = hash(text);
  }
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2));
}
async function patchWallbreak() {
  const { default: sharp } = await import('sharp');
  const root = 'public/wallbreak';
  let js = await readText(join(root, 'game.js'));
  for (const [name, options] of [
    ['chapters/forest1-v1', { quality: 90, smartSubsample: true }],
    ['title-rift-v1', { quality: 90, smartSubsample: true }],
    ['wall-impact-v1', { lossless: true }],
  ]) {
    const base = `assets/art/${name}`;
    js = replaceOnce(js, `"${base}.png"`, `"${base}.webp"`);
    await sharp(join(root, `${base}.png`)).webp({ ...options, alphaQuality: 100, effort: options.lossless ? 6 : 5 })
      .toFile(join(root, `${base}.webp`));
  }
  const html = await readText(join(root, 'index.html'));
  const script = /(<script src="game\.js\?v=)[^"&]+/g;
  if ([...html.matchAll(script)].length !== 1) throw Error('Review Wallbreak entry before upgrading.');
  await writeFile(join(root, 'game.js'), js);
  await writeFile(join(root, 'index.html'), html.replace(script, (_, prefix) => `${prefix}${hash(js).slice(0,12)}`));
}
const target = process.argv[2];
if (target === '--marble') await patchMarble();
else if (target === '--wallbreak') await patchWallbreak();
else throw Error('Choose --marble or --wallbreak.');
