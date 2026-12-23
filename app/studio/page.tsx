import { useText } from "@/lib/i18n/use-text";
import { localizeMetadata } from "@/lib/i18n/server";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Link from "@/components/i18n/link";
import Image from "next/image";
import { BrandFilm } from "@/components/brand-film";
import { Footer, Header, Kicker } from "@/components/site";
import { SectionHead } from "@/components/section-head";
import { educationFacts } from "@/lib/education";
import { pageMetadata } from "@/lib/metadata";
import { photographedClasses, formatActivityDate } from "@/lib/activities";
import { homeFeaturedWorks } from "@/lib/works";
import { FestivalHighlight } from "@/components/festival-highlight";
import activityStyles from "@/components/home-activities.module.css";
import { HomeMiniProjects } from "@/components/mini-games/home-projects";
import { HomeWorks } from "@/components/home-works";
export async function generateMetadata() {
  return localizeMetadata(
    pageMetadata("/studio", {
      absoluteTitle: "작품·활동 | 트위즈덤",
    }),
  );
}
export const revalidate = 3600;
export default function Studio() {
  const t = useText();
  const box = homeFeaturedWorks[0];
  const lesson = photographedClasses[0];
  return (
    <>
      <Header />

      <main className="brand-home" id="main-content">
        <section className="brand-hero" aria-labelledby="home-title">
          <div className="shell brand-hero-grid">
            <div className="brand-hero-copy" data-hero>
              <SectionHead
                as="h1"
                id="home-title"
                kicker="협업·제작 안내 · 트위즈덤"
                title={t(
                  <>
                    {t("추리 게임과 참여형 수업을")}
                    <br />
                    <span className="pencil-mark">{t("기획·제작합니다")}</span>
                  </>,
                )}
                lead="실물 보드게임, 웹게임, 학교·기관 대상 게임·AI 워크숍까지 트위즈덤의 제작물과 현장 기록을 모았습니다."
              />
              <div className="brand-hero-actions">
                <Link className="button button-dark" href="/contact">
                  {t("프로젝트·교육 문의")}
                  <ArrowRight size={18} weight="bold" aria-hidden="true" />
                </Link>
                <Link className="button button-outline" href="/works">
                  {t("추리 작품 보기")}
                  <ArrowRight size={18} weight="bold" aria-hidden="true" />
                </Link>
              </div>
            </div>
            {box && lesson && (
              <figure className="brand-hero-table">
                <Image
                  className="brand-hero-box"
                  src={box.image}
                  alt={t(box.alt)}
                  width={1000}
                  height={1000}
                  sizes="(max-width: 760px) 62vw, 320px"
                  priority
                />
                <Image
                  className="brand-hero-photo"
                  src={lesson.image.src}
                  alt={t(lesson.image.alt)}
                  width={1448}
                  height={1086}
                  sizes="(max-width: 760px) 54vw, 280px"
                />
                <figcaption>{t("직접 만든 상자와 교실에서 진행한 수업")}</figcaption>
              </figure>
            )}
          </div>
        </section>

        <section
          className={`shell ${activityStyles.section}`}
          aria-labelledby="home-activity-title"
        >
          <div className="brand-section-head">
            <div>
              <Kicker>{t("현장 기록")}</Kicker>
              <h2 id="home-activity-title">{t("주목할 전시와 최근 수업")}</h2>
            </div>
            <Link href="/activity">
              {t("제작\u00B7활동 기록 전체 보기")}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <FestivalHighlight />
          <div className={activityStyles.grid}>
            {t(
              photographedClasses.slice(0, 2).map((record) => (
                <Link className={activityStyles.item} href={record.href} key={record.href}>
                  <Image
                    src={record.image.src}
                    alt={t(record.image.alt)}
                    width={1448}
                    height={1086}
                    sizes="(max-width: 760px) 100vw, 50vw"
                  />
                  <time dateTime={record.date}>
                    {t(formatActivityDate(record))} · {t("최근 수업")}
                  </time>
                  <h3>{t(record.title)}</h3>
                  <p>{t(record.body)}</p>
                  <span>
                    {t("수업 기록 보기")}
                    <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              )),
            )}
          </div>
        </section>

        <HomeWorks />

        <HomeMiniProjects />

        <section className="brand-education" aria-labelledby="brand-education-title">
          <div className="shell brand-education-band">
            <Image
              src="/assets/academy-remake/cover.webp"
              width={944}
              height={1330}
              alt={t("집에 가고 싶어! 규칙서 표지")}
              sizes="(max-width: 760px) 84px, 112px"
            />
            <div>
              <Kicker>{t("집에 가고 싶어! · 영어 미스터리 수업팩")}</Kicker>
              <h2 id="brand-education-title">
                {t("영어 단서를 읽고 토론하는 수업팩도 만듭니다")}
              </h2>
              <ul>
                {t(educationFacts.map(([value]) => <li key={value}>{t(value)}</li>))}
              </ul>
            </div>
            <Link className="button button-outline" href="/academy">
              {t("영어 수업팩 보기")}
              <ArrowRight size={18} weight="bold" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <BrandFilm />

        <section className="brand-contact" id="apply" aria-labelledby="brand-contact-title">
          <div className="shell brand-contact-inner">
            <div>
              <Kicker>{t("학교·기관·제작 협업")}</Kicker>
              <h2 id="brand-contact-title">
                {t("특강이나 추리 콘텐츠 제작이")}
                <br />
                {t("필요하신가요")}
              </h2>
            </div>
            <div>
              <p>
                {t(
                  "대상과 일정, 원하시는 형태를 이메일로 보내 주시면 영업일 기준 1~2일 안에 답변드립니다. 학원용 영어 수업팩은 무료 검토팩으로 먼저 확인할 수 있습니다.",
                )}
              </p>
              <div className="brand-hero-actions">
                <Link className="button button-outline" href="/contact">
                  {t("프로젝트·교육 문의")}
                  <ArrowRight size={18} weight="bold" aria-hidden="true" />
                </Link>
                <Link href="/academy/pilot#request">
                  {t("무료 검토팩 요청")}
                  <ArrowRight size={16} weight="bold" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}