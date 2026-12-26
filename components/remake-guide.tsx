import { useText } from "@/lib/i18n/use-text";
import { EpisodeTrailer } from "./episode-trailer";
import styles from "./remake-guide.module.css";

const guides = [
  {
    id: "synopsis",
    title: "시나리오 인트로",
    note: "게임 시작 전 · 2분 41초",
    body: "사건의 배경, 네 학생과 열쇠가 사라진 장소를 확인합니다.",
  },
  {
    id: "rulebook",
    title: "게임 규칙",
    note: "진행 방법 · 3분 45초",
    body: "카드 공개와 지목 순서를 음성과 그림으로 설명합니다. 짐 카드 9장을 공개한 뒤 최종 토론과 투표를 합니다.",
  },
];
const contents = [
  ["인물 시트", "4명 × 8쪽", "각자 맡은 인물의 정보와 목표를 읽습니다."],
  ["한영 단서 카드", "언어별 16장", "짐 카드 12장과 공통 단서·투표 안내 카드 4장입니다. 같은 번호의 한국어 카드와 영어 카드 중 하나만 씁니다."],
  ["룰북", "표지 포함 8쪽", "진행 규칙, 학원 지도와 안내 QR을 담았습니다."],
];
const levels = [
  {
    level: "1단계",
    name: "영어가 아직 어려운 학생",
    english: "영어 4장",
    korean: "한국어 12장",
    cards: "짐 카드 3장 중 1장만 영어로 줍니다. 공통 단서 카드와 투표 안내 카드는 한국어입니다.",
    talk: "토론은 한국어로 합니다. 영어 카드를 펼친 학생은 단어 하나를 읽고 뜻을 말합니다.",
  },
  {
    level: "2단계",
    name: "짧은 글은 혼자 읽는 학생",
    english: "영어 9장",
    korean: "한국어 7장",
    cards: "짐 카드 3장 중 2장을 영어로 줍니다. 공통 단서 카드는 1번만 영어입니다.",
    talk: "토론은 한국어로 해도 됩니다. 근거를 말할 때는 카드의 영어 문장을 그대로 읽습니다.",
  },
  {
    level: "3단계",
    name: "영어로 말할 수 있는 학생",
    english: "영어 15장",
    korean: "한국어 1장",
    cards: "투표 안내 카드만 한국어이고 나머지는 모두 영어입니다.",
    talk: "토론은 영어로 합니다. 막히면 잠깐 한국어를 써도 됩니다.",
  },
];
const levelRules = [
  "어떤 짐 카드를 영어로 줄지는 선생님이 미리 고릅니다. 글이 짧은 카드부터 영어로 바꾸세요.",
  "한 팀에 수준이 섞여 있으면 짐 카드는 학생마다 자기 단계대로 줍니다. 공통 단서 카드는 가장 낮은 단계에 맞춥니다.",
  "영어 카드를 펼치면 1분 동안 읽게 하세요. 토론 5분은 그다음에 시작합니다.",
  "그래도 못 읽으면 같은 번호의 한국어 카드를 그 학생에게만 잠깐 보여 주고 다시 거두세요.",
  "첫 수업은 이 장수로 시작하고, 반 분위기를 보며 늘리거나 줄이세요.",
];
export function RemakeGuide() {
  const t = useText();
  return (
    <section className={`shell ${styles.section}`} id="play-guide" aria-labelledby="remake-guide-title">
      <div className={styles.heading}>
        <p className={styles.label}>{t("리메이크 구성")}</p>
        <h2 id="remake-guide-title">{t("사건 소개와 게임 규칙을 확인하세요")}</h2>
        <p>
          {t(
            "게임은 4명이 한 팀으로 약 40~50분 이상 진행합니다. 영어 수업에서는 읽기·토론·보고서 작성을 4차시로 나누어 운영할 계획입니다.",
          )}
        </p>
      </div>
      <div className={styles.contents}>
        {contents.map(([title, count, body]) => (
          <article key={title}>
            <h3>{t(title)}</h3>
            <strong>{t(count)}</strong>
            <p>{t(body)}</p>
          </article>
        ))}
      </div>
      <section className={styles.levels} id="card-levels" aria-labelledby="card-levels-title">
        <h3 id="card-levels-title">{t("영어 카드는 몇 장 쓸까요?")}</h3>
        <p>
          {t(
            "카드는 같은 번호로 한국어 카드와 영어 카드가 한 장씩 있습니다. 둘 중 하나만 씁니다. 그래서 어느 단계든 카드는 16장이고 규칙도 같습니다.",
          )}
        </p>
        <div className={styles.levelGrid}>
          {levels.map((item) => (
            <article key={item.level}>
              <p className={styles.levelName}>
                <b>{t(item.level)}</b> {t(item.name)}
              </p>
              <p className={styles.levelCount}>
                <strong>{t(item.english)}</strong>
                <span>{t(item.korean)}</span>
              </p>
              <p>{t(item.cards)}</p>
              <p>{t(item.talk)}</p>
            </article>
          ))}
        </div>
        <ul className={styles.levelRules}>
          {levelRules.map((rule) => (
            <li key={rule}>{t(rule)}</li>
          ))}
        </ul>
        <a className={styles.link} href="/assets/academy-remake/card-levels-guide.pdf" download>
          {t("선생님용 한 장 안내 받기 (PDF)")}
        </a>
      </section>
      <EpisodeTrailer id="academy-intro-film" />
      <div className={styles.videos}>
        {guides.map((guide) => (
          <article key={guide.id}>
            <a
              className={styles.poster}
              href={`/guide/going-home/${guide.id}.html${guide.id === "rulebook" ? "#rules" : ""}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t(guide.title)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/guide/going-home/media/going-home-20261017/${guide.id}-poster.webp`}
                alt=""
                width={1920}
                height={1080}
                loading="lazy"
              />
            </a>
            <div className={styles.caption}>
              <h3>{t(guide.title)}</h3>
              <span>{t(guide.note)}</span>
            </div>
            <p>{t(guide.body)}</p>
            <a
              className={styles.link}
              href={`/guide/going-home/${guide.id}.html`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("음성 슬라이드로 보기 ↗")}
            </a>
          </article>
        ))}
      </div>
      <p className={styles.language}>
        {t(
          "안내 음성과 대본은 한국어입니다. 영어 단서 카드 미리보기는 자료 페이지에서 확인할 수 있습니다.",
        )}
      </p>
    </section>
  );
}
