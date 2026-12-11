/** Review-pack and pilot requests from the academy pages. Shared by the form and the API route. */
export const inquiryInterests = ["무료 검토팩 요청", "파일럿 운영 문의", "일반 문의"] as const;
export type InquiryInterest = (typeof inquiryInterests)[number];

export type Inquiry = {
  academy: string;
  contact: string;
  contactType: "email" | "phone";
  interest: InquiryInterest;
};

export type InquiryCheck =
  | { ok: true; inquiry: Inquiry }
  | { ok: false; field: "academy" | "contact" | "interest" | "consent"; message: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkInquiry(input: Record<string, unknown>): InquiryCheck {
  const text = (value: unknown) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");
  const academy = text(input.academy);
  const contact = text(input.contact);
  const interest = text(input.interest);
  if (!academy) return { ok: false, field: "academy", message: "기관명을 입력해주세요." };
  if (academy.length > 80)
    return { ok: false, field: "academy", message: "기관명은 80자 이내로 입력해주세요." };
  if (!contact) return { ok: false, field: "contact", message: "연락처 또는 이메일을 입력해주세요." };
  const digits = contact.replace(/\D/g, "");
  const isEmail = EMAIL.test(contact) && contact.length <= 120;
  const isPhone = !isEmail && /^[\d\s()+-]+$/.test(contact) && digits.length >= 9 && digits.length <= 11;
  if (!isEmail && !isPhone)
    return {
      ok: false,
      field: "contact",
      message: "연락 가능한 휴대전화 번호 또는 이메일 주소를 확인해주세요.",
    };
  if (!interest) return { ok: false, field: "interest", message: "관심 유형을 선택해주세요." };
  if (!inquiryInterests.includes(interest as InquiryInterest))
    return { ok: false, field: "interest", message: "관심 유형을 다시 선택해주세요." };
  if (input.consent !== true && input.consent !== "on" && input.consent !== "true")
    return { ok: false, field: "consent", message: "개인정보 수집·이용에 동의해주세요." };
  return {
    ok: true,
    inquiry: {
      academy,
      contact,
      contactType: isEmail ? "email" : "phone",
      interest: interest as InquiryInterest,
    },
  };
}

/** FormSubmit answers 200 even when it drops a message, so only an explicit success counts. */
export function submissionAccepted(status: number, body: unknown): boolean {
  if (status < 200 || status >= 300) return false;
  if (!body || typeof body !== "object") return false;
  const success = (body as { success?: unknown }).success;
  return success === true || success === "true";
}

/**
 * Who may read stored requests: verified emails listed in INQUIRY_VIEWER_EMAILS
 * (comma separated), or the studio mailbox when the variable is not set.
 */
export function inquiryViewerAllowed(
  email: unknown,
  emailVerified: unknown,
  configured: string | undefined,
  fallback: string,
): boolean {
  if (typeof email !== "string" || emailVerified !== true) return false;
  const list = (configured?.trim() ? configured : fallback)
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}
