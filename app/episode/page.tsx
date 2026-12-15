import { EpisodeEvidence } from "@/components/episode-evidence";
import { EpisodeRoomEntry } from "@/components/episode-room-entry";
import { episodeOrigin } from "@/lib/episode-room";
import roomStyles from "@/components/episode-room-entry.module.css";
import { useLocale } from "next-intl";
import { useText } from "@/lib/i18n/use-text";
import { localizeMetadata } from "@/lib/i18n/server";
import Image from "next/image";
import Link from "@/components/i18n/link";
import { ArrowButton, Kicker, PageFrame } from "@/components/site";
import { SectionHead } from "@/components/section-head";
import { EpisodeTrailer } from "@/components/episode-trailer";
import { GoingHomeScenes } from "@/components/going-home-scenes";
import { EpisodeDeadline, EpisodeRounds } from "@/components/episode-play";
import trailerStyles from "@/components/episode-trailer.module.css";
import { curriculum, episodeFullTitle, episodeSubtitle, episodeTitle } from "@/lib/education";
import { pageMetadata } from "@/lib/metadata";
export async function generateMetadata() {
  return localizeMetadata(
    pageMetadata("/episode", {
      title: `에피소드 01 · ${episodeTitle}`,
      description: `${episodeFullTitle}. 학원 3층에서 두 개의 열쇠가 사라졌습니다. 네 학생이 단서를 모아 사건을 해결합니다.`,
    }),
  );
}
const cast = [
  {
    num: "01",
    name: "윤지원",
    image: "/assets/academy-remake/yoonjiwon.webp",
  },
  {
    num: "02",
    name: "박세준",
    image: "/assets/academy-remake/parksejun.webp",
  },
  {
    num: "03",
    name: "차하린",
    image: "/assets/academy-remake/chaharin.webp",
  },
  {
    num: "04",
    name: "한도경",
    image: "/assets/academy-remake/handokyung.webp",
  },
];
export default function EpisodePage() {
  const t = useText();
  const playable = Boolean(episodeOrigin());
  const en = useLocale() === "en";
  return (
    <PageFrame>
      {/* ── HERO — split with case file cover ── */}
      <section lang={en ? "en" : "ko"} className={playable ? `ep-hero-split shell ${roomStyles.spread}` : "ep-hero-split shell"}>
        <div className="ep-hero-copy">
          <SectionHead
            as="h1"
            kicker={playable ? (
              <><span className={roomStyles.issue}>{en ? "Case 01" : "사건 01"}</span> {en ? "After-school mystery game" : t(episodeSubtitle)}</>
            ) : "첫 번째 사건 · 에피소드 01"}
            title={t(
              <>
                {playable && !en ? (<>집에 가고 <span className={roomStyles.red}>싶어!</span></>) : t(episodeTitle)}
                {!playable && <><br /><em>{t(episodeSubtitle)}</em></>}
              </>,
            )}
            lead={playable ? (en
              ? "The supply cabinet and phone box keys are missing. Only four students’ bags remain unchecked."
              : "금요일 저녁, 재시험을 앞두고 자료함과 핸드폰함 열쇠가 사라졌습니다. 아직 살펴보지 않은 곳은 네 학생의 가방뿐입니다."
            ) : "금요일 저녁, 재시험을 앞둔 학원에서 자료함 열쇠와 핸드폰함 열쇠가 사라졌습니다. 아직 확인하지 못한 곳은 네 학생의 가방입니다."}
          />
          <div className="ep-hero-chips">
            {t(
              [["4인"], ["40~50분+"], [playable && en ? "Korean & English clues" : "한국어·영어 단서"]].map(([value]) => (
                <span key={value}>{t(value)}</span>
              )),
            )}
          </div>
          {playable ? <EpisodeRoomEntry /> : (
            <div className={roomStyles.resources}>
              <Link className="button button-dark ep-hero-cta" href="/academy#remake-guide-title">
                {t("시놉시스·룰 설명 영상 보기")}
              </Link>
              <a className={roomStyles.rules} href="#reasoning">{en ? "Solve a mystery solo without a room code" : "방 번호 없이 혼자 추리하기"}</a>
            </div>
          )}
        </div>
        <div className="ep-hero-visual">
          {playable ? (
            <figure className={roomStyles.jacket}>
              <a href="/assets/academy-remake/cover.webp" target="_blank" rel="noreferrer" aria-label={t(`${episodeTitle} 규칙서 표지`)}>
                <Image src="/assets/academy-remake/cover.webp" alt={t(`${episodeTitle} 규칙서 표지`)} width={994} height={1400} sizes="(max-width: 600px) 112vw, (max-width: 880px) 680px, (max-width: 1200px) 60vw, 680px" priority />
              </a>
              <figcaption>{cast.map((student) => <span key={student.num}>{t(student.name)}</span>)}</figcaption>
            </figure>
          ) : (
          <Image
            src="/assets/academy-remake/cover.webp"
            alt={t(`${episodeTitle} 규칙서 표지`)}
            width={944}
            height={1330}
            sizes="(max-width: 760px) 82vw, 38vw"
            priority
          />
          )}
        </div>
      </section>

      <EpisodeEvidence />
      <EpisodeDeadline />
      <GoingHomeScenes cluesOnly />
      {/* ── SETTING — large floor map ── */}
      <section className="ep-setting">
        <div className="shell ep-setting-inner">
          <div className="ep-setting-copy">
            <Kicker>{t("사건이 시작된 장소")}</Kicker>
            <h2>
              {t("네 사람이 있던")}
              <br />
              <span>{t("학원 3층입니다.")}</span>
            </h2>
            <p>
              {t(
                "네 학생은 3층 자습실에서 재시험을 기다리고 있었습니다. 두 열쇠가 걸려 있던 원장실 입구도 같은 층에 있습니다.",
              )}
            </p>
            <p>
              {t(
                "평면도로 두 곳의 자리를 확인하고, 가방에서 나오는 소지품을 비교하며 열쇠가 어디로 갔는지 추리합니다.",
              )}
            </p>
          </div>
          <div className="ep-setting-map">
            <Image
              src="/assets/academy-remake/floor-map.svg"
              alt={t("3층 원장실과 자습실 평면도")}
              width={850}
              height={746}
              sizes="(max-width: 760px) 100vw, 50vw"
            />
            <div className="ep-map-label">
              <span>{t("3층 평면도")}</span>
              <span>{t("사건 장소")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── CAST — profile cards ── */}
      <section className="ep-cast shell">
        <SectionHead
          className="ep-cast-head"
          kicker="재시험을 치르러 온 네 학생"
          title={t(
            <>
              {t("열쇠를 찾아야 하는")}
              <br />
              <em>{t("네 사람입니다.")}</em>
            </>,
          )}
        />
        <div className="ep-cast-grid">
          {t(
            cast.map((c) => (
              <div className="ep-cast-card" key={c.name}>
                <div className="ep-cast-img">
                  <Image
                    src={c.image}
                    width={500}
                    height={500}
                    alt={t(`${c.name} 캐릭터`)}
                    sizes="(max-width: 760px) 50vw, 25vw"
                  />
                </div>
                <div className="ep-cast-info">
                  <span className="ep-cast-index">{t(c.num)} / 04</span>
                  <strong>{t(c.name)}</strong>
                </div>
              </div>
            )),
          )}
        </div>
      </section>

      <EpisodeRounds />

      {/* ── LESSON FLOW ── */}
      <section className="ep-flow shell">
        <SectionHead
          className="ep-flow-head"
          kicker="네 번의 수업으로 푸는 사건"
          title={t(
            <>
              {t("한 차시에")}
              <br />
              <em>{t("한 단계씩 풉니다.")}</em>
            </>,
          )}
        />
        <div className="ep-steps">
          {t(
            curriculum.map((item) => (
              <div className="ep-step" key={item.session}>
                <div className="ep-step-head">
                  <b className="ep-step-num">{t(item.session)}</b>
                  <span className="ep-step-label">{t(item.label)}</span>
                </div>
                <h3>{t(item.title)}</h3>
                <p>{t(item.body)}</p>
                <span className="ep-output">
                  {t("결과물 \u00B7")}
                  {t(item.output)}
                </span>
              </div>
            )),
          )}
        </div>
      </section>

      <section className={`shell ${trailerStyles.section}`} aria-labelledby="episode-trailer-heading">
        <h2 id="episode-trailer-heading">{t("게임 소개 영상")}</h2>
        <EpisodeTrailer id="episode-trailer" />
      </section>

      {/* ── CTA ── */}
      <section className="ep-cta shell">
        <div className="ep-cta-copy">
          <SectionHead
            kicker="실제 제작 자료 확인"
            title={t(
              <>
                {t("자료를 먼저")}
                <br />
                <span>{t("직접 확인하세요.")}</span>
              </>,
            )}
            lead="단서 카드와 교사용 진행안, 결과물 예시를 시제품으로 묶어 보내드립니다. 현재 검토용 샘플은 무료입니다."
          />
        </div>
        <div className="ep-cta-actions">
          <ArrowButton>{t("무료 검토팩 요청")}</ArrowButton>
          <Link className="text-link" href="/academy/sample">
            {t("자료 미리 보기 →")}
          </Link>
        </div>
      </section>
    </PageFrame>
  );
}
