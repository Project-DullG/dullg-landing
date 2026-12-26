import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { messages as full } from "../lib/i18n/dictionary.ts";
import { loadMessages, messages } from "../lib/i18n/dictionary.browser.ts";

test("browsers start without the English dictionary and receive all of it on request", async () => {
  assert.equal(Object.keys(messages).length, 0);
  await Promise.all([loadMessages(), loadMessages()]);
  assert.ok(Object.keys(full).length > 1000);
  assert.deepEqual(messages, full);
});

test("the browser build cannot fall back to the full dictionary", async () => {
  const { imports } = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(imports["#i18n-dictionary"].browser, "./lib/i18n/dictionary.browser.ts");
  assert.match(await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"), /<EnglishDictionary>\{children\}<\/EnglishDictionary>/);
});
