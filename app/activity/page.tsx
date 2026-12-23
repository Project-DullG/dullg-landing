import { useText } from "@/lib/i18n/use-text";
import { localizeMetadata } from "@/lib/i18n/server";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import Link from "@/components/i18n/link";
import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./page.module.css";
import { PageFrame } from "@/components/site";
import { PageIntro } from "@/components/page-intro";
import {
  activityRecords,
  formatActivityDate,
  isUpcoming,
  type ActivityRecord,
} from "@/lib/activities";
import { pageMetadata } from "@/lib/metadata";
export async function generateMetadata() {
  return localizeMetadata(pageMetadata("/activity"));
}
export const revalidate = 3600;

const startOf = (record: ActivityRecord) => record.date.split("/")[0];
const actionLabel = (record: ActivityRecord) =>
  record.image
    ? "활동 내용과 사진 보기"
    : record.type === "펀딩"
      ? "텀블벅 기록 보기"
      : record.type === "수상"
        ? "대학 공식 수상 기록 보기"
        : record.href.startsWith("/activity/")
          ? "활동 내용 보기"
          : "영어 수업팩 보기";

function RecordLink({
  record,
  className,
  children,
}: {
  record: ActivityRecord;
  className: string;
  children: ReactNode;
}) {
  return record.href.startsWith("http") ? (
    <a href={record.href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={record.href} className={className}>
      {children}
    </Link>
  );
}

export default function ActivityPage() {
  const t = useText();
  const newestFirst = [...activityRecords].sort((a, b) => startOf(b).localeCompare(startOf(a)));
  const photographed = newestFirst.filter((record) => record.image);
  const cover = photographed.find((record) => !isUpcoming(record)) ?? photographed[0];
  const field = photographed.filter((record) => record !== cover);
  const ledger = newestFirst.filter((record) => !record.image);
  const meta = (record: ActivityRecord) => (
    <span className={styles.meta}>
      <time dateTime={startOf(record)}>{t(formatActivityDate(record))}</time>
      <span className={isUpcoming(record) ? styles.upcoming : undefined}>
        {t(isUpcoming(record) ? `${record.type} · 예정` : record.type)}
      </span>
    </span>
  );
  return (
    <PageFrame>
      <PageIntro
        title={t("제작·활동 기록")}
        description="학교와 지역에서 진행한 수업, 전시, 텀블벅 펀딩과 수상 기록입니다."
      >
        <a href="#activity-field">{t("사진으로 보는 현장")}</a>
        <a href="#activity-ledger">{t("펀딩·수상·제작 연혁")}</a>
        <Link href="/about#team-history">{t("팀 소개와 입주 이력 →")}</Link>
      </PageIntro>

      {cover?.image && (
        <section className={`shell ${styles.coverSection}`} aria-labelledby="activity-cover-title">
          <RecordLink record={cover} className={styles.cover}>
            <span className={styles.coverPhoto}>
              <Image
                src={cover.image.src}
                alt={t(cover.image.alt)}
                width={1448}
                height={1086}
                sizes="(max-width: 760px) 100vw, 620px"
                priority
              />
            </span>
            <div className={styles.coverCopy}>
              <span className={styles.coverTag}>{t("가장 최근 기록")}</span>
              {meta(cover)}
              <h2 id="activity-cover-title">{t(cover.title)}</h2>
              <span className={styles.body}>{t(cover.body)}</span>
              <span className={styles.action}>
                {t(actionLabel(cover))}
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </span>
            </div>
          </RecordLink>
        </section>
      )}

      <section
        id="activity-field"
        className={`shell ${styles.field}`}
        aria-labelledby="activity-field-title"
      >
        <h2 id="activity-field-title">{t("사진으로 보는 수업·전시 현장")}</h2>
        <div className={styles.prints} data-stagger>
          {field.map((record) => (
            <RecordLink
              record={record}
              className={styles.print}
              key={`${record.date}-${record.title}`}
            >
              {record.image && (
                <span className={styles.printPhoto}>
                  <Image
                    src={record.image.src}
                    alt={t(record.image.alt)}
                    width={1448}
                    height={1086}
                    sizes="(max-width: 760px) 100vw, (max-width: 1000px) 50vw, 350px"
                  />
                </span>
              )}
              {meta(record)}
              <h3>{t(record.title)}</h3>
              <span className={styles.body}>{t(record.body)}</span>
              <span className={styles.action}>
                {t(actionLabel(record))}
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </span>
            </RecordLink>
          ))}
        </div>
      </section>

      <section
        id="activity-ledger"
        className={`shell ${styles.ledger}`}
        aria-labelledby="activity-ledger-title"
      >
        <h2 id="activity-ledger-title">{t("펀딩·수상·제작 연혁")}</h2>
        <div className={styles.dockets} data-stagger>
          {ledger.map((record) => {
            const Direction = record.href.startsWith("http") ? ArrowUpRight : ArrowRight;
            return (
              <RecordLink
                record={record}
                className={styles.docket}
                key={`${record.date}-${record.title}`}
              >
                {meta(record)}
                <div className={styles.docketCopy}>
                  <h3>{t(record.title)}</h3>
                  <span className={styles.body}>{t(record.body)}</span>
                </div>
                <span className={styles.action}>
                  {t(actionLabel(record))}
                  <Direction size={16} weight="bold" aria-hidden="true" />
                </span>
              </RecordLink>
            );
          })}
        </div>
      </section>

      <section className={`shell ${styles.inquiry}`} aria-label={t("프로젝트·교육 문의")}>
        <p>{t("학교 특강, 워크숍, 전시 협업을 원하시면 대상과 희망 일정을 보내 주세요.")}</p>
        <Link className="button button-outline" href="/contact">
          {t("프로젝트·교육 문의")}
          <ArrowRight size={18} weight="bold" aria-hidden="true" />
        </Link>
      </section>
    </PageFrame>
  );
}