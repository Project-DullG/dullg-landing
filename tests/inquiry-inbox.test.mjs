import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import {
  INBOX_PATH, PAGE_SIZE, SCAN_LIMIT, cursorString, inboxHref, inboxView,
  inboxWindow, readCursor, scanLimit, statusChange, validInquiryId, validNotice,
} from "../lib/inquiry-inbox.ts";
import { loginPath, normalizeDashboardReturnPath, postLoginPath } from "../lib/auth-navigation.ts";

const records = (n, status) => Array.from({ length: n }, (_, i) => ({
  id: String(i), status: status(i), cursor: { seconds: 1000, nanoseconds: 25, id: String(i) },
}));
test("team sign-in returns only to the exact inbox, including from the English page", () => {
  for (const path of [INBOX_PATH, `/en${INBOX_PATH}`, `${INBOX_PATH}?unused=1`]) {
    const next = new URL(loginPath(path), "https://site.example").searchParams.get("next");
    assert.equal(next, INBOX_PATH);
    assert.equal(postLoginPath(undefined, next), INBOX_PATH);
  }
  for (const path of ["/team", "/team/inquiries-other", "/team/inquiries/extra"]) {
    assert.equal(normalizeDashboardReturnPath(path), null);
  }
});
test("the inbox cursor preserves exact timestamp and document tie-breaker without user text", () => {
  const anchor = { seconds: 1_800_000_000, nanoseconds: 999999999, id: "inquiry_0-9" };
  assert.deepEqual(readCursor(cursorString(anchor)), anchor);
  for (const s of [null, [], "999999999999.0.a", "1.1000000000.a", "1.0.a/b", "1.0."]) {
    assert.equal(readCursor(s), null);
  }
  assert.equal(validInquiryId("record/field"), false);
  assert.equal(validNotice("toString"), false);
  assert.equal(inboxView("constructor"), "all");
  assert.equal(inboxHref("all"), INBOX_PATH);
  assert.equal(new URL(inboxHref("answered", anchor), "https://site.example").searchParams.get("after"), cursorString(anchor));
});
test("all and filtered pages keep order, include the last record, and resume after sparse windows", () => {
  const docs = records(170, (i) => i < 67 || i % 4 === 0 ? "answered" : "new");
  for (const view of ["all", "new", "answered"]) {
    const found = [];
    let offset = 0;
    for (let pass = 0; pass <= docs.length; pass++) {
      const { rows, next } = inboxWindow(docs.slice(offset, offset + scanLimit(view) + 1), view);
      assert.ok(rows.length <= PAGE_SIZE);
      found.push(...rows);
      if (!next) break;
      const nextOffset = Number(next.id) + 1;
      assert.ok(nextOffset > offset && nextOffset <= offset + SCAN_LIMIT);
      offset = nextOffset;
    }
    assert.deepEqual(found, docs.filter(d => view === "all" || d.status === view));
  }
  assert.deepEqual(inboxWindow(docs.slice(0, SCAN_LIMIT + 1), "new"), { rows: [], next: docs[SCAN_LIMIT - 1].cursor });
});
test("legacy requests can be answered and reopened; stale writes never undo a newer decision", () => {
  assert.equal(statusChange("new", undefined, "answered", 0), "update");
  assert.equal(statusChange("answered", 1, "answered", 0), "saved");
  assert.equal(statusChange("answered", 1, "new", 1), "update");
  assert.equal(statusChange("new", 2, "answered", 0), "stale");
  assert.equal(statusChange("unknown", 0, "new", 0), "stale");
  assert.equal(statusChange("new", "bad version", "answered", 0), "stale");
});
test("both reading and changing a request check the team session before database access", async () => {
  const action = await readFile('app/team/inquiries/actions.ts','utf8');
  const page = await readFile('app/team/inquiries/page.tsx','utf8');
  const access = await readFile('lib/inquiry-team-access.ts','utf8');
  assert.match(access, /inquiryViewerAllowed\([\s\S]*session\.email_verified/);
  assert.ok(action.indexOf('if (access !== "team") notFound()') < action.indexOf('const db = getAdminDb()'));
  assert.ok(page.indexOf('if (access !== "team") notFound()') < page.indexOf('const result = await listInquiries'));
  assert.match(action, /inquiryTeamAccess\(await verifySession\(\)\)/);
  assert.match(action, /db\.runTransaction/);
});
