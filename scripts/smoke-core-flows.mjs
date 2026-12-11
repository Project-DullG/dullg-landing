// Against a local production build only. An isolated browser, synthetic contact, no external sends.
// PW_CHANNEL=msedge node scripts/smoke-core-flows.mjs http://localhost:3100
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = new URL(process.argv[2] || 'http://localhost:3100');
if (!['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)) throw Error('Use a localhost build.');
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const settings = { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' };
const local = route => new URL(route.request().url()).origin === base.origin
  ? route.continue() : route.abort();
try {
  const ctx = await browser.newContext(settings);
  await ctx.route('**/*', local);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const go = route => page.goto(new URL(route, base).href, { waitUntil: 'load' });
  const widthOK = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  const receipt = '1234567890abcdef1234567890abcdef';
  const sent = [];
  await page.route('**/api/inquiry', async route => {
    sent.push(route.request().postDataJSON());
    const success = sent.length === 2;
    await route.fulfill({ status: success ? 200 : 503, json: success ? { ok: true, id: receipt } : { ok: false } });
  });
  await go('/en/team/inquiries');
  const login = page.getByRole('link', { name: 'Sign in with a team account' });
  assert.equal(await login.getAttribute('href'), '/en/login?next=%2Fteam%2Finquiries');
  await login.click();
  await page.getByRole('heading', { name: 'Team inbox sign-in' }).waitFor();
  await widthOK();
  console.log('PASS English guest inbox, no data, sign-in return destination');

  await go('/academy/pilot');
  const form = page.locator('form[data-inquiry-js]');
  const submit = form.locator('[type=submit]');
  await submit.click();
  await form.getByRole('alert').waitFor();
  assert.equal(await form.locator('[name=academy]').evaluate(el=>el===document.activeElement), true);
  await form.locator('[name=academy]').fill('검증용 기관');
  await form.locator('[name=contact]').fill('fixture@example.invalid');
  await form.locator('[name=interest]').selectOption('일반 문의');
  await form.locator('[name=consent]').check();
  await submit.click();
  await form.getByText('접수 여부를 확인하지 못했습니다.').waitFor();
  assert.equal(await form.locator('[name=contact]').inputValue(), 'fixture@example.invalid');
  assert.ok((await form.getByRole('link', { name: '메일 앱 열기' }).getAttribute('href')).startsWith('mailto:'));
  await submit.click();
  await page.getByText(receipt, { exact: true }).waitFor();
  assert.equal(sent.length, 2); assert.ok(sent[0].submissionId);
  assert.equal(sent[0].submissionId, sent[1].submissionId);
  await widthOK();
  await page.getByRole('button', { name: '다른 요청 보내기' }).click();
  assert.equal(await form.locator('[name=contact]').inputValue(), '');
  assert.equal(await form.locator('[name=consent]').isChecked(), false);
  console.log('PASS mobile form validation, retry, same receipt key, recovery and fresh blank form');

  await go('/games/ulleung-marble');
  await page.locator('#journey-demo button.demo-loading').waitFor({ state: 'attached' });
  const mapLoaded = () => page.evaluate(() => performance.getEntriesByType('resource').some(e=>e.name.includes('board-map.svg')));
  assert.equal(await mapLoaded(), false);
  await page.locator('#journey-demo').scrollIntoViewIfNeeded();
  const roll = page.locator('[data-demo=roll]');
  await roll.click();
  await page.locator('[data-destination]').first().click();
  await page.locator('[data-demo-choice]').first().click();
  await page.locator('[data-demo=reset]').click();
  await roll.waitFor(); assert.equal(await mapLoaded(), true);
  await go('/games/ulleung-marble#try');
  await roll.waitFor();
  console.log('PASS Marble defers its map until needed; roll, choose, reset, and direct #try all work');

  await go('/games/wallbreak');
  await page.getByRole('button', { name: /한 번 벽꿍/ }).click();
  await page.getByRole('button', { name: /이야기 시작/ }).waitFor();
  await page.waitForFunction(()=>['title-rift-v1','wall-impact-v1','forest1-v1'].every(n=>performance.getEntriesByType('resource').some(e=>e.name.includes(n+'.webp') && e.decodedBodySize>0)));
  await page.getByRole('button', { name: /이야기 시작/ }).click();
  await page.getByRole('region', { name: '벽꿍 게임 타이틀' }).waitFor({ state: 'hidden' });
  assert.deepEqual(errors, []);
  console.log('PASS Wallbreak title, three WebP loads, title action and new game; no page errors');
  await ctx.close();

  const nojs = await browser.newContext({ ...settings, javaScriptEnabled: false });
  await nojs.route('**/*', local);
  const n = await nojs.newPage();
  await n.goto(new URL('/en/academy/pilot', base).href, {waitUntil:'load'});
  await n.getByText(/Online submission is unavailable with JavaScript turned off/).waitFor();
  assert.equal(await n.locator('form[data-inquiry-js]').isVisible(),false);
  assert.ok((await n.locator('noscript a[href^="mailto:"]').count()) > 0);
  console.log('PASS no-JavaScript visitor has a working email alternative');
  await nojs.close();
} finally { await browser.close(); }
