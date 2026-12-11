import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { FieldPath, Timestamp } from "firebase-admin/firestore";
import Link from "@/components/i18n/link";
import { PageFrame } from "@/components/site";
import { loginPath } from "@/lib/auth-navigation";
import { verifySession } from "@/lib/firebase/auth";
import { getAdminDb } from "@/lib/firebase/admin";
import { getText } from "@/lib/i18n/server";
import { inquiryTeamAccess } from "@/lib/inquiry-team-access";
import {
  INBOX_PATH,
  cursorString,
  inboxHref,
  inboxNotices,
  inboxStatus,
  inboxView,
  inboxWindow,
  readCursor,
  scanLimit,
  statusLabels,
  validNotice,
  validVersion,
  type Cursor,
  type InboxView,
} from "@/lib/inquiry-inbox";
import { changeInquiryStatus } from "./actions";
import { StatusButton } from "./status-button";
import styles from "./inquiries.module.css";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const t = await getText();
  return { title: t("팀 문의함"), robots: { index: false, follow: false } };
}

async function listInquiries(view: InboxView, cursor: Cursor | null) {
  let query = getAdminDb()
    .collection("inquiries")
    .orderBy("createdAt", "desc")
    .orderBy(FieldPath.documentId(), "desc")
    .select(
      "academy",
      "contact",
      "contactType",
      "interest",
      "page",
      "status",
      "statusVersion",
      "createdAt",
      "answeredAt",
    );
  if (cursor)
    query = query.startAfter(new Timestamp(cursor.seconds, cursor.nanoseconds), cursor.id);
  const snapshot = await query.limit(scanLimit(view) + 1).get();
  const docs = snapshot.docs.map((doc) => {
    const data = doc.data();
    const received = data.createdAt as Timestamp;
    const version = data.statusVersion ?? 0;
    return {
      id: doc.id,
      cursor: { id: doc.id, seconds: received.seconds, nanoseconds: received.nanoseconds },
      createdAt: received.toDate(),
      answeredAt: data.answeredAt instanceof Timestamp ? data.answeredAt.toDate() : null,
      academy: String(data.academy ?? ""),
      contact: String(data.contact ?? ""),
      href:
        data.contactType === "phone"
          ? `tel:${String(data.contact).replace(/[^\d+]/g, "")}`
          : data.contactType === "email"
            ? `mailto:${encodeURIComponent(String(data.contact)).replace(/%40/g, "@")}`
            : null,
      interest: String(data.interest ?? ""),
      source: String(data.page ?? ""),
      status: inboxStatus(data.status),
      version: validVersion(version) ? version : null,
    };
  });
  return inboxWindow(docs, view);
}

type Params = { view?: string; after?: string; notice?: string };
export default async function InquiriesPage({ searchParams }: { searchParams: Promise<Params> }) {
  const [session, t, locale] = await Promise.all([verifySession(), getText(), getLocale()]);
  const access = inquiryTeamAccess(session);
  if (access === "guest")
    return (
      <PageFrame>
        <section className={`shell ${styles.wrap}`}>
          <h1>{t("팀 문의함")}</h1>
          <p className={styles.lead}>
            {t("팀 계정으로 로그인하면 검토팩 요청과 파일럿 문의를 확인할 수 있습니다.")}
          </p>
          <Link className="button button-dark" href={loginPath(INBOX_PATH)}>
            {t("팀 계정으로 로그인")}
          </Link>
        </section>
      </PageFrame>
    );
  if (access !== "team") notFound();
  const params = await searchParams;
  const view = inboxView(params.view);
  const cursor = readCursor(params.after);
  const notice = validNotice(params.notice) ? params.notice : null;
  // Failure is different from an empty inbox. Leave both the retry and previous-page links usable.
  const result = await listInquiries(view, cursor).catch(() => null);
  const when = new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  return (
    <PageFrame>
      <section className={`shell ${styles.wrap}`}>
        <h1>{t("팀 문의함")}</h1>
        <p className={styles.lead}>
          {t("검토팩·파일럿 문의가 들어옵니다. 연락을 마친 뒤 답변 완료로 표시해 주세요.")}
        </p>
        <nav className={styles.tabs} aria-label={t("처리 상태별 보기")}>
          {(["all", "new", "answered"] as const).map((key) => (
            <Link
              key={key}
              href={inboxHref(key)}
              prefetch={false}
              aria-current={view === key ? "page" : undefined}
            >
              {t(key === "all" ? "전체 문의" : statusLabels[key])}
            </Link>
          ))}
        </nav>
        {notice && (
          <p className={styles.notice} role={notice === "saved" ? "status" : "alert"}>
            {t(inboxNotices[notice])}
          </p>
        )}
        {!result ? (
          <div className={styles.empty} role="alert">
            <p>{t("요청 목록을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.")}</p>
            <a href={locale === "en" ? `/en${inboxHref(view, cursor)}` : inboxHref(view, cursor)}>
              {t("목록 다시 불러오기")}
            </a>
          </div>
        ) : result.rows.length === 0 ? (
          <p className={styles.empty}>
            {t(
              cursor || result.next
                ? "이 구간에는 해당하는 문의가 없습니다."
                : view === "all"
                  ? "아직 들어온 요청이 없습니다."
                  : view === "new"
                    ? "답변을 기다리는 문의가 없습니다."
                    : "아직 답변 완료로 표시한 문의가 없습니다.",
            )}
          </p>
        ) : (
          <ul className={styles.list} aria-label={t("접수된 문의")}>
            {result.rows.map((row) => (
              <li key={row.id} className={styles.row}>
                <div className={styles.details}>
                  <p className={styles.meta}>
                    <strong data-open={row.status === "new"}>
                      {t(row.status ? statusLabels[row.status] : "상태 확인 필요")}
                    </strong>
                    <span>{t(row.interest)}</span>
                  </p>
                  <h2>{row.academy}</h2>
                  <p>{row.href ? <a href={row.href}>{row.contact}</a> : row.contact}</p>
                  <div className={styles.history}>
                    <span>
                      {t("접수 시각")}{" "}
                      <time dateTime={row.createdAt.toISOString()}>
                        {when.format(row.createdAt)}
                      </time>
                    </span>
                    {row.status === "answered" && row.answeredAt && (
                      <span>
                        {t("답변 완료 시각")}{" "}
                        <time dateTime={row.answeredAt.toISOString()}>
                          {when.format(row.answeredAt)}
                        </time>
                      </span>
                    )}
                  </div>
                  {row.source && (
                    <details className={styles.source}>
                      <summary>{t("보낸 페이지")}</summary>
                      <span>{row.source}</span>
                    </details>
                  )}
                </div>
                {row.status && row.version !== null && (
                  <form action={changeInquiryStatus} className={styles.control}>
                    <input type="hidden" name="id" value={row.id} />
                    <input type="hidden" name="version" value={row.version} />
                    <input
                      type="hidden"
                      name="target"
                      value={row.status === "new" ? "answered" : "new"}
                    />
                    <input type="hidden" name="view" value={view} />
                    {cursor && <input type="hidden" name="after" value={cursorString(cursor)} />}
                    <StatusButton
                      label={t(row.status === "new" ? "답변 완료로 표시" : "답변 대기로 되돌리기")}
                      busy={t("저장 중…")}
                    />
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
        <nav className={styles.pager} aria-label={t("문의 목록 이동")}>
          {cursor && (
            <Link prefetch={false} href={inboxHref(view)}>
              {t("최근 접수로 돌아가기")}
            </Link>
          )}
          {result?.next && (
            <Link prefetch={false} href={inboxHref(view, result.next)}>
              {t("이전 접수 더 보기")}
            </Link>
          )}
        </nav>
        <p className={styles.foot}>
          {t(
            "시각은 한국 기준입니다. 처리일로부터 1년이 지난 연락처는 보관 의무가 없으면 삭제해 주세요.",
          )}
        </p>
      </section>
    </PageFrame>
  );
}
