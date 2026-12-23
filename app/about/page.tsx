import { useText } from "@/lib/i18n/use-text";
import { localizeMetadata } from "@/lib/i18n/server";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import Link from "@/components/i18n/link";
import { Kicker, PageFrame } from "@/components/site";
import { SectionHead } from "@/components/section-head";
import { ClueProcess } from "@/components/clue-process";
import { PageIntro } from "@/components/page-intro";
import { pageMetadata } from "@/lib/metadata";
import { BRAND } from "@/lib/site-config";
import { didimterResidency, riseAward } from "@/lib/recognition";
import styles from "./recognition.module.css";
import { PressKit, TeamProof, TeamTimeline } from "@/components/team-story";
export async function generateMetadata() {
  return localizeMetadata(pageMetadata("/about"));
}
export default function AboutPage() {
  const t = useText();
  return (
    <PageFrame>
      <div className="about-intro-wrap">
        <PageIntro title={t("트위즈덤 소개")} description={t(BRAND.description)} />
        <Image
          className="about-intro-art"
          src="/assets/site-art/twist-card.webp"
          alt=""
          width={820}
          height={428}
          sizes="360px"
          priority
        />
      </div>

      <TeamProof />

      <section id="team-history" className="about-brand shell" aria-labelledby="about-brand-title">
        <div>
          <Kicker>{BRAND.meaning}</Kicker>
          <h2 id="about-brand-title">
            {t("반전을 알고 나면")}
            <br />
            <span className="pencil-mark">{t("단서가 다시 보이는 이름")}</span>
          </h2>
          <p>
            {t("twisdom은 반전을 뜻하는 Twist와 지혜를 뜻하는 Wisdom을 합친 이름입니다. 반전을 알고 나면 앞서 읽은 단서를 다시 보게 된다는 뜻입니다.")}
          </p>
          <p>
            {t(
              "수업에서 학생들은 단서를 두고 토론합니다. 읽은 내용을 근거로 말하고, 친구의 추리를 따지고, 다른 설명을 새로 세웁니다. 그렇게 문해력·추론력·사고력·창의력을 씁니다.",
            )}
          </p>
          <p>
            {t(
              "보드게임 동아리 덜지니어스에서 시작해 ProjectDullG와 단서공방이라는 이름으로 작품을 제작하고 수업을 진행했습니다. 이제 트위즈덤이라는 이름으로 게임과 교육 콘텐츠를 선보입니다.",
            )}
          </p>
          <a
            className="about-record-link"
            href="https://www.handong.edu/kor/camplife/stu-organ/club/physical/"
            target="_blank"
            rel="noopener noreferrer"
          >
            {t("덜지니어스 동아리 소개 ↗")}
          </a>
          <dl>
            <div>
              <dt>{t("하는 일")}</dt>
              <dd>{t("머더미스터리 콘텐츠 기획\u00B7제작")}</dd>
            </div>
            <div>
              <dt>{t("교육")}</dt>
              <dd>{t("게임\u00B7AI 활용 수업 \u00B7 영어 미스터리 수업팩 준비")}</dd>
            </div>
            <div>
              <dt>{t("브랜드명")}</dt>
              <dd>{t(BRAND.fullName)}</dd>
            </div>
          </dl>
        </div>
        <figure>
          <Image
            src="/assets/brand/project-dullg-banner-top.webp"
            width={1701}
            height={2835}
            alt={t("이전 브랜드 ProjectDullG 소개 배너")}
            sizes="(max-width: 760px) 52vw, 240px"
          />
          <figcaption>{t("이전 브랜드 ProjectDullG로 활동할 때 사용한 배너입니다.")}</figcaption>
        </figure>
      </section>

      <TeamTimeline />

      <section className={styles.band} aria-labelledby="recognition-title">
        <div className={`shell ${styles.section}`}>
          <div className={styles.head}>
            <Kicker>{t("입주·수상 이력")}</Kicker>
            <h2 id="recognition-title">{t("공식 기록으로 확인할 수 있는 이력")}</h2>
          </div>
          <article className={styles.card}>
            <p className={styles.stamp}>
              <time dateTime={riseAward.date}>2025.10.30</time> · {t("수상")}
            </p>
            <h3>{t(riseAward.title)}</h3>
            <p>{t(riseAward.description)}</p>
            <dl>
              <div>
                <dt>{t("참가팀")}</dt>
                <dd>{t(riseAward.team)}</dd>
              </div>
              <div>
                <dt>{t("대회 주관")}</dt>
                <dd>{t(riseAward.organizers)}</dd>
              </div>
            </dl>
            <a href={riseAward.source} target="_blank" rel="noopener noreferrer">
              {t(riseAward.sourceLabel)}
              {t("에서 확인 ↗")}
            </a>
          </article>
          <article className={styles.card}>
            <p className={styles.stamp}>
              <time dateTime={didimterResidency.verifiedOn}>2026.09.07</time> · {t("입주 확인")}
            </p>
            <h3>{t(didimterResidency.title)}</h3>
            <p>{t("울산 중구 청년디딤터 공식 입주기업 목록에서 확인할 수 있습니다.")}</p>
            <dl>
              <div>
                <dt>{t("등록명")}</dt>
                <dd>{t(didimterResidency.registeredName)}</dd>
              </div>
            </dl>
            <a href={didimterResidency.source} target="_blank" rel="noopener noreferrer">
              {t("공식 입주기업 소개 ↗")}
            </a>
          </article>
        </div>
      </section>

      <section id="process" className="brand-method shell" aria-labelledby="brand-method-title">
        <SectionHead
          className="brand-method-head"
          id="brand-method-title"
          kicker="제작 과정"
          title={t(<>{t("사건 설계부터 플레이테스트까지")}</>)}
          lead="인물별 정보와 사건의 결말을 정하고, 플레이하면서 단서가 드러나는 순서를 확인합니다."
        />
        <ClueProcess />
      </section>

      <PressKit />

      <nav className={`shell ${styles.next}`} aria-label={t("작품과 교육 더 보기")}>
        <p>{t("영어 미스터리 수업팩은 정식 출시 전입니다.")}</p>
        <div>
          <Link href="/works">
            {t("추리 작품 보기")}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/activity">
            {t("제작·활동 기록")}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/academy">
            {t("영어 수업팩 보기")}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/contact">
            {t("프로젝트·교육 문의")}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </nav>
    </PageFrame>
  );
}