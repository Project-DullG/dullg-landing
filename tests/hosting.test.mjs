import test from "node:test";
import assert from "node:assert/strict";
import { onFirebaseHosting, publicRequestHost, publicRequestUrl, trustedClientIp } from "../lib/hosting.ts";

const firebase = { K_SERVICE: "site", FIREBASE_CONFIG: "{}" };
const vercel = { VERCEL: "1" };
const inner = "http://0.0.0.0:8080/logout?next=%2Fgames";
const req = (headers, url = inner) => new Request(url, { headers });

test("Firebase is recognised only from both platform variables and never on Vercel", () => {
  assert.equal(onFirebaseHosting(firebase), true);
  for (const env of [{}, vercel, { K_SERVICE: "site" }, { FIREBASE_CONFIG: "{}" }, { ...firebase, ...vercel }])
    assert.equal(onFirebaseHosting(env), false);
});

test("Firebase requests get the public address back instead of the bind address", () => {
  for (const headers of [
    { host: "twisdom.co.kr" },
    { host: "site-abc.a.run.app", "x-forwarded-host": "twisdom.co.kr" },
  ]) {
    assert.equal(publicRequestUrl(req(headers), firebase), "https://twisdom.co.kr/logout?next=%2Fgames");
    assert.equal(publicRequestHost(req(headers), firebase), "twisdom.co.kr");
  }
});

test("other hosts keep the original request values even when forwarding headers are supplied", () => {
  for (const env of [{}, vercel]) {
    const request = req({ host: "a.example", "x-forwarded-host": "evil.example" }, "https://a.example/x");
    assert.equal(publicRequestUrl(request, env), "https://a.example/x");
    assert.equal(publicRequestHost(request, env), "a.example");
  }
});

test("malformed forwarded hosts and paths cannot move the request to another host", () => {
  for (const host of ["evil.example/path", "a@evil.example", "x".repeat(256)])
    assert.equal(publicRequestUrl(req({ "x-forwarded-host": host }), firebase), inner);
  assert.equal(
    new URL(publicRequestUrl(req({ host: "twisdom.co.kr" }, "http://0.0.0.0:8080//evil.example/a"), firebase)).host,
    "twisdom.co.kr",
  );
});

test("the visitor address comes only from the header the current platform overwrites", () => {
  const request = req({ "x-forwarded-for": "198.51.100.9, 10.0.0.1", "x-fah-client-ip": "203.0.113.7" });
  assert.equal(trustedClientIp(request, vercel), "198.51.100.9");
  assert.equal(trustedClientIp(request, firebase), "203.0.113.7");
  assert.equal(trustedClientIp(request, {}), null);
  assert.equal(trustedClientIp(req({ "x-fah-client-ip": "not-an-ip" }), firebase), null);
  assert.equal(trustedClientIp(req({ "x-forwarded-for": "198.51.100.9" }), firebase), null);
});
