import { ArrowUpRight, DownloadSimple } from "@phosphor-icons/react/dist/ssr";
import Link from "@/components/i18n/link";
import { CountUp } from "@/components/count-up";
import { useText } from "@/lib/i18n/use-text";
import { works } from "@/lib/works";
import { fundingProjects } from "@/lib/funding";
import { activityRecords, photographedClasses, formatActivityDate, type ActivityRecord } from "@/lib/activities";
import { miniProjects } from "@/lib/mini-projects";
import { didimterResidency, riseAward } from "@/lib/recognition";
import styles from "./team-story.module.css";

const toNumber = (text: string) => Number(text.replace(/[^\d]/g, ""));

/** Figures read straight from the site's own records. */
export function TeamProof() {
  const t = useText();
  const physical = works.filter((work) => work.platform === "실물 보드게임").length;
  const raised = fundingProjects.reduce((sum, project) => sum + toNumber(project.amount), 0);
  const figures = [
    {
      value: works.length,
      unit: "편",
      label: "직접 만든 머더미스터리",
      note: `실물 보드게임 ${physical}편 · 앱 수록 ${works.length - physical}편`,
    },
    {
      value: fundingProjects.length,
      unit: "회",
      label: "텀블벅 펀딩, 모두 목표 달성",
      note: `모인 금액 합계 ${raised.toLocaleString("ko-KR")}원`,
    },
    {
      value: photographedClasses.length,
      unit: "건",
      label: "사진과 함께 공개한 수업 기록",
      href: "/academy#academy-record-title",
      note: "울릉고등학교 · 울릉군 · 온라인 강의",
    },
    {
      value: miniProjects.length + 1,
      unit: "개",
      label: "브라우저에서 하는 웹게임",
      href: "/mini-projects#last-screening",
      note: `퍼즐·아케이드 ${miniProjects.length}종과 추리 게임 잔향 탐정`,
      scope: "학생 작품·울릉마블 제외 기준",
    },
  ];
  return (
    <section className={styles.proof} aria-labelledby="team-proof-title">
      <div className={styles.shell}>
        <div className={styles.proofHead}>
          <p className={styles.kicker}>{t("숫자로 보는 트위즈덤")}</p>
          <h2 id="team-proof-title">
            {t("직접 만들어 내놓고,")}
            <br />
            {t("교실에서 가르쳐 본 팀")}
          </h2>
        </div>
        <dl className={styles.figures} data-stagger>
          {figures.map((figure) => (
            <div key={figure.label}>
              <dt>
                {figure.href ? <Link href={figure.href}>{t(figure.label)}</Link> : t(figure.label)}
              </dt>
              <dd>
                <span className={styles.figure}>
                  <CountUp value={figure.value} />
                  <small>{t(figure.unit)}</small>
                </span>
                <span className={styles.note}>
                  {t(figure.note)}
                  {figure.scope && <><br />{t(figure.scope)}</>}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <p className={styles.badges}>
          <a href={riseAward.source} target="_blank" rel="noopener noreferrer">
            {t(riseAward.title)}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <a href={didimterResidency.source} target="_blank" rel="noopener noreferrer">
            {t(didimterResidency.title)}
            <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </p>
      </div>
    </section>
  );
}

/** Every public record in date order, oldest first, grouped by year. */
export function TeamTimeline() {
  const t = useText();
  const latestFunding = fundingProjects[fundingProjects.length - 1];
  const records: ActivityRecord[] = [
    ...activityRecords,
    ...(activityRecords.some((record) => record.href === latestFunding.url)
      ? []
      : [
          {
            date: `${latestFunding.startsOn}/${latestFunding.endsOn}`,
            type: "펀딩" as const,
            title: latestFunding.title,
            body: "",
            href: latestFunding.url,
          },
        ]),
  ].sort((a, b) => a.date.split("/")[0].localeCompare(b.date.split("/")[0]));
  const years = [...new Set(records.map((record) => record.date.slice(0, 4)))];
  return (
    <section className={styles.timeline} aria-labelledby="team-timeline-title">
      <div className={styles.shell}>
        <div className={styles.timelineHead}>
          <p className={styles.kicker}>{t("걸어온 길")}</p>
          <h2 id="team-timeline-title">
            {t("보드게임 동아리에서 시작해")}
            <br />
            {t("펀딩과 교실까지")}
          </h2>
        </div>
        <div className={styles.years}>
          {years.map((year) => (
            <div className={styles.year} key={year}>
              <h3>{year}</h3>
              <ol data-stagger>
                {records
                  .filter((record) => record.date.startsWith(year))
                  .map((record) => {
                    const inner = (
                      <>
                        <time dateTime={record.date.split("/")[0]}>
                          {t(formatActivityDate(record))}
                        </time>
                        <span className={styles.type} data-type={record.type}>
                          {t(record.type)}
                        </span>
                        <strong>{t(record.title)}</strong>
                      </>
                    );
                    return (
                      <li key={record.href + record.date}>
                        {record.href.startsWith("/") ? (
                          <Link href={record.href}>{inner}</Link>
                        ) : (
                          <a href={record.href} target="_blank" rel="noopener noreferrer">
                            {inner}
                          </a>
                        )}
                      </li>
                    );
                  })}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const logos = [
  { name: "가로형 로고", file: "twisdom-horizontal", tone: "black" },
  { name: "가로형 로고 · 흰색", file: "twisdom-horizontal", tone: "white" },
  { name: "한글 로고", file: "twisdom-lockup-ko", tone: "black" },
  { name: "심볼", file: "twisdom-symbol", tone: "black" },
] as const;

/** Official logo files for press and event materials. */
export function PressKit() {
  const t = useText();
  return (
    <section className={styles.kit} id="press-kit" aria-labelledby="press-kit-title">
      <div className={styles.shell}>
        <div className={styles.logoHead}>
          <p className={styles.kicker}>{t("언론·행사 자료")}</p>
          <h2 id="press-kit-title">{t("공식 로고")}</h2>
          <p>{t("기사나 행사 자료에 쓸 수 있습니다. SVG는 인쇄용, PNG는 문서·발표용입니다.")}</p>
        </div>
        <ul className={styles.logos}>
          {logos.map((logo) => {
            const base = `/assets/brand/${logo.file}-${logo.tone}`;
            return (
              <li key={logo.name} className={logo.tone === "white" ? styles.dark : undefined}>
                <span className={styles.logoPreview}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`${base}.svg`} alt={t(`트위즈덤 ${logo.name}`)} />
                </span>
                <span className={styles.logoName}>{t(logo.name)}</span>
                <span className={styles.logoFiles}>
                  <a href={`${base}.svg`} download>
                    <DownloadSimple size={14} aria-hidden="true" />
                    SVG
                  </a>
                  <a href={`${base}.png`} download>
                    <DownloadSimple size={14} aria-hidden="true" />
                    PNG
                  </a>
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
