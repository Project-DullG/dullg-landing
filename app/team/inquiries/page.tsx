import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/i18n/link";
import { PageFrame } from "@/components/site";
import { verifySession } from "@/lib/firebase/auth";
import { getAdminDb } from "@/lib/firebase/admin";
import { inquiryViewerAllowed } from "@/lib/inquiry";
import { BRAND } from "@/lib/site-config";
import styles from "./inquiries.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "받은 검토팩 요청",
  robots: { index: false, follow: false },
};

type Row = {
  id: string;
  academy: string;
  contact: string;
  contactType: string;
  interest: string;
  page: string;
  createdAt: Date | null;
};

const when = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

/** Team-only list of review-pack and pilot requests stored by /api/inquiry. */
export default async function InquiriesPage() {
  const session = await verifySession();
  if (!session) {
    return (
      <PageFrame>
        <section className={`shell ${styles.wrap}`}>
          <h1>받은 검토팩 요청</h1>
          <p className={styles.lead}>트위즈덤 팀 계정으로 로그인한 뒤 이 주소를 다시 열어 주세요.</p>
          <Link className="button button-dark" href="/login">
            로그인
          </Link>
        </section>
      </PageFrame>
    );
  }
  if (
    !inquiryViewerAllowed(
      session.email,
      session.email_verified,
      process.env.INQUIRY_VIEWER_EMAILS,
      BRAND.email,
    )
  )
    notFound();

  let rows: Row[] = [];
  let failed = false;
  try {
    const snap = await getAdminDb()
      .collection("inquiries")
      .orderBy("createdAt", "desc")
      .limit(200)
      .get();
    rows = snap.docs.map((doc) => {
      const d = doc.data();
      return {
        id: doc.id,
        academy: String(d.academy ?? ""),
        contact: String(d.contact ?? ""),
        contactType: String(d.contactType ?? ""),
        interest: String(d.interest ?? ""),
        page: String(d.page ?? ""),
        createdAt: typeof d.createdAt?.toDate === "function" ? d.createdAt.toDate() : null,
      };
    });
  } catch {
    failed = true;
  }

  return (
    <PageFrame>
      <section className={`shell ${styles.wrap}`}>
        <h1>받은 검토팩 요청</h1>
        <p className={styles.lead}>
          사이트 양식으로 들어온 요청을 최근 순으로 최대 200건 보여줍니다. 팀 계정에서만 열립니다.
          개인정보 안내에 따라 처리 후 1년이 지나면 Firebase 콘솔에서 삭제해 주세요.
        </p>
        {failed ? (
          <p className={styles.empty}>요청 목록을 불러오지 못했습니다. 잠시 후 다시 열어 주세요.</p>
        ) : rows.length === 0 ? (
          <p className={styles.empty}>아직 들어온 요청이 없습니다.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <caption>요청 {rows.length}건</caption>
              <thead>
                <tr>
                  <th scope="col">받은 시각</th>
                  <th scope="col">기관명</th>
                  <th scope="col">연락처</th>
                  <th scope="col">관심 유형</th>
                  <th scope="col">보낸 페이지</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.createdAt ? when.format(row.createdAt) : "-"}</td>
                    <td>{row.academy}</td>
                    <td>
                      <a
                        href={
                          row.contactType === "email"
                            ? `mailto:${row.contact}`
                            : `tel:${row.contact.replace(/[^\d+]/g, "")}`
                        }
                      >
                        {row.contact}
                      </a>
                    </td>
                    <td>{row.interest}</td>
                    <td>{row.page || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PageFrame>
  );
}
