export const INBOX_PATH = "/team/inquiries";
export const PAGE_SIZE = 20;
// A sparse filter must not read an entire collection in one request.
export const SCAN_LIMIT = 60;
export const statusLabels = { new: "답변 대기", answered: "답변 완료" } as const;
export type InquiryStatus = keyof typeof statusLabels;
export type InboxView = "all" | InquiryStatus;
export const inboxNotices = {
  saved: "처리 상태를 저장했습니다.",
  stale: "다른 팀원이 먼저 변경했습니다. 현재 상태를 확인해 주세요.",
  missing: "이 문의는 더 이상 목록에 없습니다.",
  invalid: "변경할 수 없는 요청입니다. 목록에서 다시 선택해 주세요.",
  failed: "저장 여부를 확인하지 못했습니다. 현재 상태를 확인한 뒤 다시 시도해 주세요.",
} as const;
export type InboxNotice = keyof typeof inboxNotices;
export function validNotice(value: unknown): value is InboxNotice {
  return typeof value === "string" && Object.hasOwn(inboxNotices, value);
}
export function inboxStatus(value: unknown): InquiryStatus | null {
  return value === "new" || value === "answered" ? value : null;
}
export function inboxView(value: unknown): InboxView {
  return inboxStatus(value) ?? "all";
}
export function validInquiryId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(value);
}
export type Cursor = { seconds: number; nanoseconds: number; id: string };
export function readCursor(value: unknown): Cursor | null {
  if (typeof value !== "string" || value.length > 130) return null;
  const parts = /^(\d{1,12})\.(\d{1,9})\.([A-Za-z0-9_-]{1,100})$/.exec(value);
  if (!parts || Number(parts[1]) > 253402300799) return null;
  return { seconds: Number(parts[1]), nanoseconds: Number(parts[2]), id: parts[3] };
}
export function cursorString({ seconds, nanoseconds, id }: Cursor): string {
  return `${seconds}.${nanoseconds}.${id}`;
}
export function inboxHref(view: InboxView, after: Cursor | null = null, notice?: InboxNotice) {
  const query = new URLSearchParams();
  if (view !== "all") query.set("view", view);
  if (after) query.set("after", cursorString(after));
  if (notice) query.set("notice", notice);
  const suffix = query.toString();
  return suffix ? `${INBOX_PATH}?${suffix}` : INBOX_PATH;
}
export function scanLimit(view: InboxView) {
  return view === "all" ? PAGE_SIZE : SCAN_LIMIT;
}
// The extra record is a lookahead. Resume after the last *examined* record,
// even when a window contained no matching requests. Never skip unseen matches.
export function inboxWindow<T extends { status: unknown; cursor: Cursor }>(
  docs: T[],
  view: InboxView,
) {
  const rows: T[] = [];
  let examined = 0;
  for (const doc of docs) {
    if (rows.length === PAGE_SIZE || examined === scanLimit(view)) break;
    examined++;
    if (view === "all" || doc.status === view) rows.push(doc);
  }
  const next = docs.length > examined && examined > 0 ? docs[examined - 1].cursor : null;
  return { rows, next };
}
export function validVersion(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}
export function statusChange(
  storedStatus: unknown,
  storedVersion: unknown,
  target: InquiryStatus,
  expectedVersion: number,
): "update" | "saved" | "stale" {
  const version = storedVersion === undefined ? 0 : storedVersion;
  if (!inboxStatus(storedStatus) || !validVersion(version)) return "stale";
  if (storedStatus === target) return "saved";
  return version === expectedVersion ? "update" : "stale";
}
