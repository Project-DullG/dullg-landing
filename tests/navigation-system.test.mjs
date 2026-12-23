import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import { translateText, localizedPath } from "../lib/i18n/translate.ts";
import {
  currentNavigation,
  desktopNavigation,
  mobileNavigation,
  studyNavigation,
  studyLinks,
  studyTools,
  footerLearning,
  footerStudio,
  secondaryNavigation,
  reviewPack,
  studyLogin,
} from "../lib/navigation.ts";

test("every learning entry for My learning uses the journal, including mobile and English", () => {
  // On desktop, My learning sits in the English learning submenu.
  for (const menu of [secondaryNavigation["/english"], mobileNavigation, studyLinks, footerLearning]) {
    const entries = menu.filter((item) => item.label === "나의 학습");
    assert.deepEqual(
      entries.map((item) => item.href),
      ["/english/journal"],
    );
    assert.equal(localizedPath(entries[0].href, "en"), "/en/english/journal");
  }
  assert.equal(studyLogin.href, "/login?next=%2Fenglish");
  assert.equal(studyLinks.length, 4);
  assert.equal(studyTools.length, 3);
});

test("menu destinations are distinct and translated, and resolve back to themselves", () => {
  for (const menu of [
    desktopNavigation,
    mobileNavigation,
    studyNavigation,
    footerLearning,
    footerStudio,
  ]) {
    assert.equal(new Set(menu.map((item) => item.href)).size, menu.length);
    for (const { href, label } of menu) {
      assert.doesNotMatch(translateText(label, "en"), /[가-힣]/, label);
      assert.equal(currentNavigation(href, menu), href);
    }
  }
});

test("the nearest visible section wins on child routes in both languages", () => {
  for (const [path, desktop, mobile = desktop] of [
    ["/", "/"],
    ["/english/community/post", "/english", "/english/community"],
    ["/english/community-extra", "/english"],
    ["/english/journal/day", "/english", "/english/journal"],
    ["/english/review", "/english"],
    ["/speaking/study", "/english"],
    ["/academy/sample", "/academy"],
    ["/episode", "/academy"],
    ["/materials/lesson", "/academy", "/materials"],
    ["/activity/record", "/works", "/activity"],
    ["/works/story", "/works"],
    ["/mini-projects/play", "/works", "/mini-projects"],
    ["/studio", "/works", "/studio"],
    ["/games/last-screening", "/works"],
    ["/academy/pilot", "/academy", reviewPack.href],
    ["/worksheets", undefined],
    ["/englishish", undefined],
  ]) {
    for (const url of [path, `/en${path}/?level=1#start`]) {
      assert.equal(currentNavigation(url, desktopNavigation), desktop, url);
      assert.equal(currentNavigation(url, mobileNavigation), mobile, url);
    }
  }
});

test("study home covers players without stealing the current tab or tool", () => {
  for (const { href } of studyNavigation) {
    assert.equal(currentNavigation(`/en${href}/child`, studyNavigation), href);
  }
  for (const url of ["/english/play/story", "/en/english/practice/pack"]) {
    assert.equal(currentNavigation(url, studyNavigation), "/english");
  }
});

test("the header, footer and study controls do not hardcode separate learning URLs", () => {
  for (const file of ["header.tsx", "site.tsx", "english/study-navigation.tsx"]) {
    const source = readFileSync(new URL(`../components/${file}`, import.meta.url), "utf8");
    assert.doesNotMatch(source, /["'`]\/english(?:[?#/"'`])/, file);
  }
});
