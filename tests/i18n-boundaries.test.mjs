import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { localizedPath } from "../lib/i18n/localized-path.ts";
import { localizedPath as legacyPath, translateText } from "../lib/i18n/translate.ts";
import { coursesEnglishDictionary } from "../lib/english/course-content.ts";
import { coursesEnglishDictionary as legacyCourses } from "../lib/english/courses.ts";
import { practiceEnglishDictionary } from "../lib/english/practice.ts";
import { guidesEnglishDictionary } from "../lib/english/content-guides.ts";
import discovery from "../lib/i18n/en-discovery-v2.json" with { type: "json" };

const root = new URL("../", import.meta.url);
function imports(file) {
  const source = readFileSync(new URL(file, root), "utf8");
  return ts.preProcessFile(source, true, true).importedFiles.map(({ fileName }) => fileName);
}

test("navigation uses the standalone path helper and the old export stays identical", () => {
  assert.equal(legacyPath, localizedPath);
  assert.deepEqual(imports("lib/i18n/localized-path.ts"), ["./source-only.json"]);
  for (const file of ["components/i18n/link.tsx", "components/i18n/language-switch.tsx"]) {
    const deps = imports(file);
    assert.ok(deps.includes("@/lib/i18n/localized-path"));
    assert.ok(!deps.includes("@/lib/i18n/translate"));
  }
});

test("shared translations do not pull in the lesson catalog or progress logic", () => {
  const seen = new Set();
  function visit(file) {
    if (seen.has(file) || file.endsWith(".json")) return;
    seen.add(file);
    for (const name of imports(file)) {
      if (!name.startsWith(".") && !name.startsWith("@/")) continue;
      const url = name.startsWith("@/") ? new URL(name.slice(2), root) : new URL(name, new URL(file, root));
      const local = url.href.slice(root.href.length);
      visit(/\.(ts|json)$/.test(local) ? local : `${local}.ts`);
    }
  }
  visit("lib/i18n/translate.ts");
  for (const file of seen) {
    assert.doesNotMatch(file, /^lib\/english\/(?:catalog|courses|progress|.*-episodes)\.ts$/);
  }
});

test("course, practice and guide translations work synchronously without mounting", () => {
  assert.equal(legacyCourses, coursesEnglishDictionary);
  for (const dictionary of [practiceEnglishDictionary, coursesEnglishDictionary, guidesEnglishDictionary]) {
    assert.ok(Object.keys(dictionary).length > 0);
    for (const [ko, en] of Object.entries(dictionary)) {
      // The discovery UI intentionally overrides one shared practice label.
      assert.equal(translateText(ko, "en"), discovery[ko] ?? en);
      assert.equal(translateText(ko, "ko"), ko);
    }
  }
});
