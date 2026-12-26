import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { communityOriginAllowed } from "../lib/english/community.ts";
import { checkInquiry } from "../lib/inquiry.ts";
import { blankInquiryDraft, createInquiryAttempt } from "../lib/inquiry-intake.ts";
import { receiveInquiry, saveInquiry, scheduleInquiryNotice } from "../lib/inquiry-intake-server.ts";
import { SITE_URL } from "../lib/site.ts";
import { BRAND } from "../lib/site-config.ts";
import { translateText } from "../lib/i18n/translate.ts";

const key = "396a12e1-625e-44d4-bcc9-edcf519fc456";
const anotherKey = "8ba6fd45-a31e-4776-b128-475daa02b495";
const base = { academy: "  Sample   Academy  ", contact: "inquiry@example.test", interest: "무료 검토팩 요청", consent: true, page: "/academy/pilot", submissionId: key };
const { inquiry } = checkInquiry(base);
const prod = { NODE_ENV: "production", VERCEL: "1", VERCEL_ENV: "production" };

// A serialized, create-only in-memory Firestore boundary. No Admin initialization or network calls.
function memoryDb() {
  const rows = new Map();
  let tail = Promise.resolve(), sequence = 0;
  function create(id, value) { assert.ok(!rows.has(id)); rows.set(id, { ...value }); }
  return {
    rows,
    collection(name) {
      assert.equal(name, "inquiries");
      return { doc(id = String(++sequence).padStart(20, "A")) {
        return { id, async create(value) { create(id, value); } };
      } };
    },
    runTransaction(work) {
      const run = tail.then(async () => {
        const writes = [];
        const result = await work({
          async get({ id }) { return { exists: rows.has(id), data: () => rows.get(id) }; },
          create({ id }, value) { writes.push(() => create(id, value)); },
        });
        for (const write of writes) write();
        return result;
      });
      tail = run.catch(() => {});
      return run;
    },
  };
}
function req(body, headers = {}) {
  return new Request("https://form.example.test/api/inquiry", {
    method: "POST", body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { host: "form.example.test", origin: "https://form.example.test", ...headers },
  });
}
function harness() {
  const db = memoryDb(), scheduled = [], sent = [];
  const deps = {
    originAllowed: communityOriginAllowed,
    save: (key, fields) => saveInquiry(db, key, fields, 123),
    onNewCommit: () => {
      assert.ok(db.rows.size > 0);
      scheduleInquiryNotice(prod, (task) => scheduled.push(task), async (url, init) => {
        sent.push({ url, init }); return Response.json({ success: true });
      });
    },
  };
  return { db, deps, sent, scheduled, post: (body, headers) => receiveInquiry(req(body, headers), deps) };
}

test("concurrent submissions and later normalized retries yield one durable, private receipt and one deferred notice", async () => {
  const h = harness();
  const changedWhitespace = { ...base, academy: "Sample Academy", consent: "on", page: "/academy/pilot/?private=query#secret", submissionId: key.toUpperCase() };
  const [a, b] = await Promise.all([h.post(base), h.post(changedWhitespace)]);
  assert.equal(a.status, 200); assert.equal(b.status, 200); assert.equal(a.headers.get("Cache-Control"), "no-store");
  const receipt = await a.json();
  assert.deepEqual(Object.keys(receipt).sort(), ["id", "ok"]);
  assert.equal(receipt.ok, true); assert.match(receipt.id, /^[0-9a-f]{32}$/); assert.notEqual(receipt.id, key);
  assert.deepEqual(await b.json(), receipt); assert.equal(h.db.rows.size, 1);
  const stored = h.db.rows.get(receipt.id);
  assert.deepEqual(stored, { ...inquiry, page: base.page, consent: true, status: "new", createdAt: 123 });
  stored.status = "handled";
  assert.deepEqual(await (await h.post(base)).json(), receipt); assert.equal(stored.status, "handled");
  assert.equal(h.scheduled.length, 1); assert.equal(h.sent.length, 0);
  await h.scheduled[0]();
  assert.equal(h.sent.length, 1);
  const { url, init } = h.sent[0];
  assert.equal(url, `https://formsubmit.co/ajax/${BRAND.email}`);
  assert.deepEqual(JSON.parse(init.body), { _subject: "[트위즈덤] 새 문의 알림", message: `비공개 팀 문의함을 열어 주세요: ${new URL("/team/inquiries", SITE_URL).href}` });
  assert.deepEqual(init.headers, { "Content-Type": "application/json", Accept: "application/json" });
  assert.equal(init.credentials, "omit"); assert.equal(init.redirect, "error"); assert.equal(init.referrerPolicy, "no-referrer");
  assert.ok(init.signal instanceof AbortSignal);
});

test("reused keys with changed fields return only a generic conflict, and never update or notify", async () => {
  const h = harness();
  const receipt = await (await h.post(base)).json();
  for (const change of [{ academy: "Different" }, { contact: "other@example.test" }, { interest: "일반 문의" }, { page: "/en/academy/pilot" }]) {
    const res = await h.post({ ...base, ...change });
    assert.equal(res.status, 409);
    assert.deepEqual(await res.json(), { ok: false, message: "같은 요청 번호에 다른 내용이 입력되었습니다." });
  }
  assert.equal(h.scheduled.length, 1); assert.equal(h.db.rows.size, 1);
  assert.equal(h.db.rows.get(receipt.id).contact, base.contact);
  const fresh = await (await h.post({ ...base, submissionId: anotherKey })).json();
  assert.notEqual(fresh.id, receipt.id); assert.equal(h.scheduled.length, 2);
});

test("legacy forms still get committed receipts without server notifications or storing arbitrary page data", async () => {
  const h = harness();
  const a = await h.post({ ...base, submissionId: undefined, page: "https://not-the-site.test/private" });
  const r = await a.json();
  assert.equal(a.status, 200); assert.ok(r.ok); assert.match(r.id, /^[A-Za-z0-9]{20}$/);
  assert.equal(h.db.rows.get(r.id).page, ""); assert.equal(h.scheduled.length, 0);
});

test("invalid keys, honeypot, field errors, malformed/oversized bodies and disallowed origin have no side effects", async () => {
  const h = harness();
  for (const bad of [null, 0, {}, "", "../key", key + "\n", "396a12e1-625e-44d4-0cc9-edcf519fc456"]) {
    const response = await h.post({ ...base, submissionId: bad });
    assert.equal(response.status, 400); assert.equal((await response.json()).ok, false);
  }
  for (const body of ["{", "false", "[]", { ...base, _honey: "x" }]) assert.equal((await h.post(body)).status, 400);
  const invalid = await h.post({ ...base, consent: false });
  assert.equal((await invalid.json()).field, "consent");
  assert.equal((await h.post({ text: "x".repeat(2200) })).status, 413);
  assert.equal((await h.post(base, { origin: "https://other.example.test" })).status, 403);
  assert.equal(h.db.rows.size, 0); assert.equal(h.scheduled.length, 0);
});

test("DB failures never schedule an alert; loss of the commit acknowledgement can later be recovered", async () => {
  const h = harness();
  const failed = await receiveInquiry(req(base), { ...h.deps, save: async () => { throw Error("unavailable"); } });
  assert.equal(failed.status, 503); assert.equal(h.db.rows.size, 0); assert.equal(h.scheduled.length, 0);
  const lost = await receiveInquiry(req(base), { ...h.deps, save: async (...args) => { await h.deps.save(...args); throw Error("lost acknowledgement"); } });
  assert.equal(lost.status, 503); assert.equal((await lost.json()).ok, false); assert.equal(h.scheduled.length, 0);
  const retry = await (await h.post(base)).json();
  assert.ok(h.db.rows.has(retry.id)); assert.equal(h.db.rows.size, 1); assert.equal(h.scheduled.length, 0);
});

test("optional notice is disabled outside production; relay or scheduler failure cannot invalidate the receipt", async () => {
  for (const env of [{}, { NODE_ENV: "production" }, { ...prod, NODE_ENV: "development" }, { ...prod, NODE_ENV: "test" }, { ...prod, VERCEL: "0" }, { ...prod, VERCEL_ENV: "preview" }, { ...prod, FIRESTORE_EMULATOR_HOST: "localhost:8080" }, { ...prod, NODE_TEST_CONTEXT: "child-v8" }, { NODE_ENV: "production", K_SERVICE: "site" }, { NODE_ENV: "production", FIREBASE_CONFIG: "{}" }, { ...prod, VERCEL_ENV: "preview", K_SERVICE: "site", FIREBASE_CONFIG: "{}" }]) {
    scheduleInquiryNotice(env, () => assert.fail("scheduled"), () => assert.fail("sent"));
  }
  const h = harness();
  const res = await receiveInquiry(req(base), { ...h.deps, onNewCommit: () => { throw Error("no scheduling support"); } });
  assert.equal(res.status, 200); assert.ok(h.db.rows.has((await res.json()).id));
  let job; let calls = 0;
  scheduleInquiryNotice(prod, (t) => { job = t; }, async () => { calls++; throw Error("relay down"); });
  await job(); assert.equal(calls, 1);
  scheduleInquiryNotice({ NODE_ENV: "production", K_SERVICE: "site", FIREBASE_CONFIG: "{}" }, (t) => { job = t; }, async () => { calls++; });
  await job(); assert.equal(calls, 2);
});

test("client double-clicks share one flight; a lost HTTP response retries the original UUID and receives the same receipt", async () => {
  const h = harness(), payloads = []; let keys = 0;
  const attempt = createInquiryAttempt(async (url, init) => {
    assert.equal(url, "/api/inquiry"); assert.equal(init.mode, "same-origin"); assert.equal(init.redirect, "error");
    payloads.push(JSON.parse(init.body)); const response = await h.post(payloads.at(-1));
    if (payloads.length === 1) throw Error("response lost after commit");
    return response;
  }, () => { keys++; return key; });
  const first = attempt.submit(inquiry, base.page);
  assert.equal(attempt.submit(inquiry, base.page), first);
  assert.deepEqual(await first, { kind: "unconfirmed" });
  const retry = await attempt.submit(inquiry, base.page);
  assert.equal(retry.kind, "received"); assert.ok(h.db.rows.has(retry.id));
  assert.deepEqual(await attempt.submit(inquiry, base.page), retry);
  assert.equal(keys, 1); assert.equal(payloads.length, 2); assert.deepEqual(payloads[0], payloads[1]);
  assert.equal(h.db.rows.size, 1); assert.equal(h.scheduled.length, 1);
});

test("only a successful API receipt confirms the client; abort, malformed success, validation and conflict stay recoverable", async () => {
  for (const [status, body, kind] of [[200, { ok: true }, "unconfirmed"], [200, { success: true }, "unconfirmed"], [200, { ok: true, id: " " }, "unconfirmed"], [200, { ok: false, id: "a".repeat(32) }, "unconfirmed"], [503, { ok: true, id: "a".repeat(32) }, "unconfirmed"], [400, { ok: false, field: "academy", message: "기관명을 입력해주세요." }, "invalid"], [409, { ok: false }, "conflict"]]) {
    const attempt = createInquiryAttempt(async () => Response.json(body, { status }), () => key);
    assert.equal((await attempt.submit(inquiry, base.page)).kind, kind);
  }
  const timeout = createInquiryAttempt((_, { signal }) => new Promise((_, reject) => signal.addEventListener("abort", () => reject(signal.reason))), () => key, 5);
  assert.deepEqual(await timeout.submit(inquiry, base.page), { kind: "unconfirmed" });
  assert.deepEqual(blankInquiryDraft(), { academy: "", contact: "", interest: "", consent: false });
});

test("public copy and form still name the privacy policy and provide localized recovery rather than a client relay", async () => {
  const [form, privacy, catalog] = await Promise.all(["components/form-section.tsx", "app/privacy/page.tsx", "lib/i18n/en-inquiry-intake.json"].map((p) => readFile(new URL(`../${p}`, import.meta.url), "utf8")));
  assert.match(form, /href="\/privacy"/); assert.match(form, /aria-invalid/);
  assert.match(form, /href=\{requestMailto\(/); assert.match(form, /navigator\.clipboard\.writeText/);
  assert.doesNotMatch(form, /formsubmit\.co|submissionAccepted|SUBMIT_URL/i);
  assert.match(privacy, /FormSubmit으로 보내지 않습니다/); assert.match(privacy, /2026년 12월 12일/);
  for (const [ko, en] of Object.entries(JSON.parse(catalog))) {
    assert.equal(translateText(ko, "ko"), ko); assert.equal(translateText(ko, "en"), en);
  }
});
