import { useText } from "@/lib/i18n/use-text";
import { useLocale } from "next-intl";
import { localizeMetadata } from "@/lib/i18n/server";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Link from "@/components/i18n/link";
import { DashboardPreview } from "@/components/dashboard-preview";
import { PageFrame } from "@/components/site";
import { educationFacts, episodeFullTitle, episodeTitle } from "@/lib/education";
import { pageMetadata } from "@/lib/metadata";
import { RemakeGuide } from "@/components/remake-guide";
import { DebateScene } from "@/components/debate-scene";
import { HeroStack } from "@/components/hero-stack";
import { GoingHomeScenes } from "@/components/going-home-scenes";
import { AcademyReasons, ClassroomRecord, StudentArtifacts } from "@/components/academy-appeal";
import styles from "./overview.module.css";
export async function generateMetadata() {
  return localizeMetadata(pageMetadata("/academy", { title: "영어 미스터리 수업팩" }));
}
const pathways = [
  {
    title: "4차시 수업 흐름",
    body: "어휘·읽기·게임·영어 사건 보고서",
    href: "/academy/curriculum",
  },
  {
    title: "수업 자료 미리보기",
    body: "학생용 카드·워크북·교사용 진행안",
    href: "/academy/sample",
  },
  { title: "수업용 에피소드", body: "첫 사건의 배경과 등장인물", href: "/episode" },
  { title: "파일럿 운영 안내", body: "진행 절차·운영 조건·검토팩 요청", href: "/academy/pilot" },
];
const pack = [
  {
    name: "게임 자료",
    body: "규칙서, 네 인물의 인물 시트, 한영 단서 카드, 학원 3층 평면도. 4명이 한 팀으로 사건을 풉니다.",
  },
  {
    name: "학생 워크북 Level 1~3",
    body: "같은 사건을 수준별 세 권으로 나눴습니다. 어휘·배경, 읽기, 게임 메모, 진상과 영어 사건 보고서까지 한 권에 담습니다.",
  },
  {
    name: "교사용 진행안",
    body: "차시별 진행 순서, 카드 공개 시점, 수업 운영 체크리스트. 영어 교사 한 명이 진행하는 것을 기준으로 만듭니다.",
  },
  {
    name: "교실용 진행 화면",
    body: "같은 와이파이에서 학생 휴대폰으로 라운드를 진행하는 화면입니다. 검토팩에는 들어가지 않으며, 첫 파일럿에서 교실 운영을 시험합니다.",
    status: "준비 중",
  },
];
const tools = [
  ["학원생과 반", "학생 정보를 등록하고 반에 배정합니다."],
  ["성적과 참여도", "시험·차시별 점수, 참여도와 메모를 남깁니다."],
  ["리포트", "미스터리 수업 기록의 반별 평균을 한눈에 봅니다."],
  ["학생 본인 조회", "연결된 학생은 자기 성적을 확인합니다."],
];
export default function AcademyPage() {
  const t = useText();
  const en = useLocale() === "en";
  return (
    <PageFrame>
      <section className={`shell ${styles.hero}`} aria-labelledby="academy-title">
        <div data-hero>
          <p className={styles.status}>{t("파일럿 준비 중")}</p>
          <h1 id="academy-title">
            {t("영어 단서를 읽고")}
            <br />
            <span className="pencil-mark">{t("근거를 대며")}</span> {t("토론하는 수업")}
          </h1>
          <p className={styles.workTitle}>{t(episodeTitle)}</p>
          <p className={styles.lead}>
            {t(
              "네 학생 중 한 명을 맡아 영어 단서를 읽고 서로 질문합니다. 카드 내용을 근거로 친구의 추리를 따지고, 마지막에는 자기 판단과 근거를 영어로 정리합니다.",
            )}
          </p>
          <p className={styles.notice}>
            {t(
              "인물 시트·한영 단서 카드·안내 영상을 미리 볼 수 있습니다. 게임은 4명이 한 팀이며, 수준별 워크북과 4차시 운영안은 첫 파일럿에서 함께 점검합니다.",
            )}
          </p>
          <div className={styles.actions}>
            <Link className="button button-dark" href="/academy/pilot#request">
              {t("무료 검토팩 요청")}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link href="/academy/sample">{t("자료 미리보기 →")}</Link>
          </div>
          <nav className="section-jumps" aria-label={t("수업 살펴보기")}>
            <Link href="/academy/curriculum">{t("4차시 흐름")}</Link>
            <a href="#debate">{t("토론 예시")}</a>
            <Link href="/episode#reasoning" prefetch={false}>{t("한 줄 추리")}</Link>
          </nav>
          <p className={styles.packNote}>
            {t(
              "무료 검토팩: 1p 소개서 · 4차시 커리큘럼 · 학생용 단서 카드 · 교사용 진행안 샘플 · 운영 체크리스트. 구매나 파일럿 참여 의무는 없습니다.",
            )}
          </p>
        </div>
        <HeroStack
          coverAlt={t(`${episodeFullTitle} 규칙서 표지`)}
          caption={`${t(episodeTitle)} ${t("\u00B7 수업용 규칙서")}`}
        />
      </section>
      <section className={`shell ${styles.facts}`} aria-label={t("수업팩 운영 조건")} data-stagger>
        {t(
          educationFacts.map(([value, label]) => (
            <div key={value}>
              <b>{t(value)}</b>
              <span>{t(label)}</span>
            </div>
          )),
        )}
      </section>
      <section className={`shell ${styles.pack}`} aria-labelledby="academy-pack-title">
        <div className={styles.packHead}>
          <p className={styles.label}>{t("수업팩 구성")}</p>
          <h2 id="academy-pack-title">{t("한 사건으로 네 번의 수업을 운영하는 데 필요한 것")}</h2>
          <Link className="button button-dark" href="/academy/pilot#request">
            {t("무료 검토팩 요청")}
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <ol className={styles.packList} data-stagger>
          {pack.map((item, index) => (
            <li key={item.name}>
              <span className={styles.packIndex}>{String(index + 1).padStart(2, "0")}</span>
              <h3>
                {t(item.name)}
                {item.status && <em>{t(item.status)}</em>}
              </h3>
              <p>{t(item.body)}</p>
            </li>
          ))}
        </ol>
      </section>
      <GoingHomeScenes />
      <AcademyReasons />
      <DebateScene />
      <StudentArtifacts />
      <aside className={`shell ${styles.reasoning}`}>
        <div>
          <h2>{en ? "What made you change your mind?" : "어떤 단서가 판단을 바꿨나요?"}</h2>
          <p>{en ? "Did the keys go missing at 7:10? Read one more line and compare your choices." : "7시 10분, 열쇠가 사라진 걸까요? 기록 한 줄을 더 읽고 처음 판단과 비교해 보세요."}</p>
        </div>
        <Link href="/episode#reasoning" prefetch={false}>
          {en ? "Try the exercise" : "한 줄 추리 해보기"}
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </aside>
      <ClassroomRecord />
      <RemakeGuide />
      <section className={`shell ${styles.details}`} aria-labelledby="academy-details-title">
        <h2 id="academy-details-title">{t("수업 자료와 4차시 운영안")}</h2>
        <div className={styles.paths} data-stagger>
          {t(
            pathways.map((item) => (
              <Link href={item.href} key={item.href}>
                <div>
                  <h3>{t(item.title)}</h3>
                  <p>{t(item.body)}</p>
                </div>
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            )),
          )}
        </div>
      </section>
      <section className={styles.tools} id="tools" aria-labelledby="academy-tools-title">
        <div className={`shell ${styles.toolsGrid}`}>
          <div>
            <p className={styles.label}>{t("학원 관리 도구")}</p>
            <h2 id="academy-tools-title">{t("학원생\u00B7반\u00B7성적 관리")}</h2>
            <p className={styles.lead}>
              {t(
                "학생 등록부터 성적 조회까지 예시 화면에서 살펴보세요. 체험 화면은 가상 학생 데이터를 사용합니다.",
              )}
            </p>
            <dl className={styles.toolList}>
              {t(
                tools.map(([title, body]) => (
                  <div key={title}>
                    <dt>{t(title)}</dt>
                    <dd>{t(body)}</dd>
                  </div>
                )),
              )}
            </dl>
            <div className={styles.actions}>
              <Link className="button button-dark" href="/demo">
                {t("학원 관리 체험")}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/login">{t("학원 관리 로그인 →")}</Link>
            </div>
          </div>
          <DashboardPreview />
        </div>
      </section>
    </PageFrame>
  );
}
