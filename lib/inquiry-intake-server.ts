import { createHash } from "node:crypto";
import type { Firestore } from "firebase-admin/firestore";
import { onFirebaseHosting, publicRequestHost, publicRequestUrl } from "./hosting.ts";
import { checkInquiry, type Inquiry } from "./inquiry.ts";
import { SITE_URL } from "./site.ts";
import { BRAND } from "./site-config.ts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const noStore = { "Cache-Control": "no-store" };
const reply = (status: number, body: object) => Response.json(body, { status, headers: noStore });

type Fields = Inquiry & { consent: true; page: string };
type Saved = { kind: "created" | "replay"; id: string } | { kind: "conflict" };
type Dependencies = {
  originAllowed: (origin: string | null, url: string, host: string | null) => boolean;
  save: (key: string | null, fields: Fields) => Promise<Saved>;
  onNewCommit: () => void;
};

// Only public form locations belong in the team inbox, never a query, fragment or arbitrary URL.
function formPage(value: unknown) {
  const pathname = typeof value === "string" ? value.split(/[?#]/, 1)[0].replace(/\/$/, "") : "";
  return pathname === "/academy/pilot" || pathname === "/en/academy/pilot" ? pathname : "";
}

export async function saveInquiry(
  db: Firestore,
  key: string | null,
  fields: Fields,
  createdAt: unknown,
): Promise<Saved> {
  const inquiries = db.collection("inquiries");
  const record = { ...fields, createdAt, status: "new" };
  if (key === null) {
    // A cached, older form has no retry key. Keep its original write/response contract.
    const ref = inquiries.doc();
    await ref.create(record);
    return { kind: "created", id: ref.id };
  }
  // The public receipt is not the replay key. No separate index with personal data to expire.
  const id = createHash("sha256").update(`inquiry:${key}`).digest("hex").slice(0, 32);
  const ref = inquiries.doc(id);
  return db.runTransaction(async (tx): Promise<Saved> => {
    const existing = await tx.get(ref);
    if (existing.exists) {
      const original = existing.data();
      return Object.entries(fields).every(([name, value]) => original?.[name] === value)
        ? { kind: "replay", id }
        : { kind: "conflict" };
    }
    tx.create(ref, record);
    return { kind: "created", id };
  });
}

export async function receiveInquiry(request: Request, deps: Dependencies) {
  if (
    !deps.originAllowed(
      request.headers.get("origin"),
      publicRequestUrl(request),
      publicRequestHost(request),
    )
  )
    return reply(403, { ok: false, message: "현재 사이트에서 다시 시도해 주세요." });
  let body: Record<string, unknown>;
  try {
    // Reject oversized bodies even without Content-Length, without buffering the entire request.
    const reader = request.body?.getReader();
    if (!reader) throw new Error("empty");
    const decoder = new TextDecoder();
    let raw = "",
      bytes = 0;
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > 8000 || (raw += decoder.decode(chunk.value, { stream: true })).length > 2000) {
        void reader.cancel().catch(() => undefined);
        return reply(413, { ok: false, message: "입력 내용이 너무 깁니다." });
      }
    }
    raw += decoder.decode();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("shape");
    body = parsed as Record<string, unknown>;
  } catch {
    return reply(400, { ok: false, message: "요청 형식을 확인해 주세요." });
  }
  if (
    body._honey ||
    (body.submissionId !== undefined &&
      (typeof body.submissionId !== "string" ||
        body.submissionId.length !== 36 ||
        !UUID.test(body.submissionId)))
  )
    return reply(400, { ok: false, message: "요청 형식을 확인해 주세요." });
  const checked = checkInquiry(body);
  if (!checked.ok) return reply(400, { ok: false, field: checked.field, message: checked.message });
  const key = typeof body.submissionId === "string" ? body.submissionId.toLowerCase() : null;
  let saved: Saved;
  try {
    saved = await deps.save(key, { ...checked.inquiry, consent: true, page: formPage(body.page) });
  } catch {
    // A timeout can happen after commit. Do not claim failure or send an alert on this path.
    return reply(503, { ok: false, message: "접수 여부를 확인하지 못했습니다." });
  }
  if (saved.kind === "conflict")
    return reply(409, { ok: false, message: "같은 요청 번호에 다른 내용이 입력되었습니다." });
  if (key !== null && saved.kind === "created") {
    try {
      deps.onNewCommit();
    } catch {
      /* Scheduling is best effort; the receipt is already durable. */
    }
  }
  return reply(200, { ok: true, id: saved.id });
}

type NoticeEnvironment = {
  NODE_ENV?: string;
  VERCEL?: string;
  VERCEL_ENV?: string;
  K_SERVICE?: string;
  FIREBASE_CONFIG?: string;
  FIRESTORE_EMULATOR_HOST?: string;
  NODE_TEST_CONTEXT?: string;
};

// This function intentionally has no request, receipt, headers, timestamps or visitor arguments.
export function scheduleInquiryNotice(
  env: NoticeEnvironment,
  after: (task: () => Promise<void>) => void,
  transport: typeof fetch,
) {
  if (
    env.NODE_ENV !== "production" ||
    !((env.VERCEL === "1" && env.VERCEL_ENV === "production") || onFirebaseHosting({ ...env })) ||
    env.FIRESTORE_EMULATOR_HOST ||
    env.NODE_TEST_CONTEXT
  )
    return;
  after(async () => {
    try {
      const inbox = new URL("/team/inquiries", SITE_URL);
      if (inbox.protocol !== "https:" || inbox.username || inbox.password) return;
      await transport(`https://formsubmit.co/ajax/${BRAND.email}`, {
        method: "POST",
        cache: "no-store",
        credentials: "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: "[트위즈덤] 새 문의 알림",
          message: `비공개 팀 문의함을 열어 주세요: ${inbox.href}`,
        }),
        signal: AbortSignal.timeout(4000),
      });
    } catch {
      /* No retries or visitor-facing delivery claims for an optional notification. */
    }
  });
}
