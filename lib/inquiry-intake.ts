import type { Inquiry, InquiryCheck } from "./inquiry.ts";

type Invalid = Extract<InquiryCheck, { ok: false }>;
export type InquiryOutcome =
  | { kind: "received"; id: string }
  | { kind: "invalid"; message: string; field?: Invalid["field"] }
  | { kind: "conflict" | "unconfirmed" };
export type InquiryDraft = { academy: string; contact: string; interest: string; consent: boolean };
export const blankInquiryDraft = (): InquiryDraft => ({
  academy: "",
  contact: "",
  interest: "",
  consent: false,
});

function readReceipt(status: number, body: unknown): InquiryOutcome {
  const data = body && typeof body === "object" ? (body as Record<string, unknown>) : null;
  if (
    status === 200 &&
    data?.ok === true &&
    typeof data.id === "string" &&
    /^(?:[A-Za-z0-9]{20}|[0-9a-f]{32})$/.test(data.id)
  )
    return { kind: "received", id: data.id };
  if (status === 409) return { kind: "conflict" };
  if (data?.ok === false && (status === 400 || status === 403 || status === 413)) {
    const field = data.field;
    return {
      kind: "invalid",
      message: typeof data.message === "string" ? data.message : "요청 형식을 확인해 주세요.",
      field:
        field === "academy" || field === "contact" || field === "interest" || field === "consent"
          ? field
          : undefined,
    };
  }
  return { kind: "unconfirmed" };
}

/** One in-memory logical request. No identifying information or retry key goes into browser storage. */
export function createInquiryAttempt(
  transport: typeof fetch = fetch,
  makeKey: () => string = () => crypto.randomUUID(),
  timeoutMs = 20_000,
) {
  let key: string | undefined;
  let active: Promise<InquiryOutcome> | undefined;
  let confirmed: Extract<InquiryOutcome, { kind: "received" }> | undefined;
  async function post(inquiry: Inquiry, page: string): Promise<InquiryOutcome> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      key ??= makeKey();
      const { academy, contact, interest } = inquiry;
      const res = await transport("/api/inquiry", {
        method: "POST",
        mode: "same-origin",
        redirect: "error",
        signal: controller.signal,
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          academy,
          contact,
          interest,
          consent: true,
          page,
          submissionId: key,
        }),
      });
      const outcome = readReceipt(res.status, await res.json().catch(() => null));
      if (outcome.kind === "received") confirmed = outcome;
      return outcome;
    } catch {
      return { kind: "unconfirmed" };
    } finally {
      clearTimeout(timer);
    }
  }
  return {
    submit(inquiry: Inquiry, page: string) {
      if (confirmed) return Promise.resolve(confirmed);
      return (active ??= post(inquiry, page).finally(() => {
        active = undefined;
      }));
    },
  };
}
