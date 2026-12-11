import assert from "node:assert/strict";
import { test } from "node:test";
import { checkInquiry, submissionAccepted } from "../lib/inquiry.ts";

const base = { academy: " 포항  영어학원 ", contact: "010-1234-5678", interest: "무료 검토팩 요청", consent: true };

test("a complete review-pack request is normalised and typed", () => {
  const result = checkInquiry(base);
  assert.equal(result.ok, true);
  assert.deepEqual(result.inquiry, {
    academy: "포항 영어학원",
    contact: "010-1234-5678",
    contactType: "phone",
    interest: "무료 검토팩 요청",
  });
  assert.equal(checkInquiry({ ...base, contact: "Director@Academy.kr" }).inquiry.contactType, "email");
});

test("each missing or invalid field points back to that field", () => {
  for (const [patch, field] of [
    [{ academy: "  " }, "academy"],
    [{ academy: "가".repeat(81) }, "academy"],
    [{ contact: "" }, "contact"],
    [{ contact: "12345" }, "contact"],
    [{ contact: "call me 0101234567" }, "contact"],
    [{ interest: "" }, "interest"],
    [{ interest: "광고 제안" }, "interest"],
    [{ consent: false }, "consent"],
  ]) {
    const result = checkInquiry({ ...base, ...patch });
    assert.equal(result.ok, false, JSON.stringify(patch));
    assert.equal(result.field, field, JSON.stringify(patch));
  }
});

test("the email relay counts as delivered only when it says so", () => {
  assert.equal(submissionAccepted(200, { success: "true" }), true);
  assert.equal(submissionAccepted(200, { success: true }), true);
  assert.equal(submissionAccepted(200, { success: "false", message: "This form needs Activation." }), false);
  assert.equal(submissionAccepted(200, null), false);
  assert.equal(submissionAccepted(500, { success: "true" }), false);
});