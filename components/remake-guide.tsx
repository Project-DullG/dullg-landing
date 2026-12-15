import { useText } from "@/lib/i18n/use-text";
import { EpisodeTrailer } from "./episode-trailer";
import styles from "./remake-guide.module.css";

const guides = [
  {
    id: "synopsis",
    title: "시나리오 인트로",
    note: "게임 시작 전 · 2분 35초",
    body: "사건의 배경, 네 학생과 열쇠가 사라진 장소를 확인합니다.",
  },
  {
    id: "rulebook",
    title: "게임 규칙",
    note: "진행 방법 · 3분 18초 · 무음",
    body: "카드 공개와 지목 순서를 자막과 그림으로 설명합니다. 소지품 9장 공개 후 최종 토론과 투표를 진행합니다.",
  },
];
const contents = [
  ["인물 시트", "4명 × 8쪽", "각자 맡은 인물의 정보와 목표를 읽습니다."],
  ["한영 단서 카드", "언어별 16장", "소지품 12장과 공통 단서·투표 안내 4장입니다. 같은 번호의 한국어판과 영어판 중 한 장만 써서 한 게임에 16장을 씁니다."],
  ["룰북", "표지 포함 8쪽", "진행 규칙, 학원 지도와 안내 QR을 담았습니다."],
];
const levels = [
  {
    level: "1단계",
    name: "영어 맛보기",
    who: "짧은 영어 문장을 도움을 받아 읽는 학생",
    english: "영어 4장",
    korean: "한국어 12장",
    cards: "짐 카드는 한 사람당 1장만 영어입니다. 공통 단서 1~3번과 투표 안내 4번은 한국어입니다.",
    talk: "토론은 한국어로 합니다. 영어 카드를 공개한 사람은 카드 속 단어 하나를 소리 내 읽고 뜻을 설명합니다.",
  },
  {
    level: "2단계",
    name: "영어로 근거 찾기",
    who: "짧은 문단을 혼자 읽고 핵심을 말할 수 있는 학생",
    english: "영어 9장",
    korean: "한국어 7장",
    cards: "짐 카드는 한 사람당 2장이 영어입니다. 공통 단서는 1번만 영어, 2·3번과 투표 안내 4번은 한국어입니다.",
    talk: "토론은 한국어로 해도 됩니다. 다만 근거를 대면 영어 카드의 문장을 그대로 읽어 주세요.",
  },
  {
    level: "3단계",
    name: "영어로 토론하기",
    who: "카드를 혼자 읽고 영어로 근거를 설명할 수 있는 학생",
    english: "영어 15장",
    korean: "한국어 1장",
    cards: "짐 카드 12장과 공통 단서 1~3번이 모두 영어입니다. 투표 안내 4번은 규칙을 정확히 전하려고 한국어로 둡니다.",
    talk: "토론은 영어로 합니다. 말이 막히면 교사가 정한 짧은 시간만 한국어를 씁니다.",
  },
];
const levelRules = [
  "카드는 번호마다 한국어판과 영어판이 한 쌍입니다. 게임에는 쌍 중 한 장만 올리고, 두 언어를 같이 펼치지 않습니다. 어느 단계든 한 게임은 16장이고 규칙은 같습니다.",
  "짐 카드 중 어느 장을 영어로 줄지는 게임 전에 교사가 정합니다. 낮은 단계일수록 글이 짧은 카드부터 영어로 바꿉니다.",
  "한 팀에 수준이 섞이면 짐 카드는 학생마다 자기 단계대로 주고, 공통 단서는 팀에서 가장 낮은 단계에 맞춥니다.",
  "영어 카드를 공개하면 5분 토론과 별도로 모두 읽을 시간 1분을 줍니다.",
  "학생이 도움을 받아도 카드를 읽지 못하면, 교사가 같은 번호의 한국어판을 그 학생에게만 잠깐 보여 주고 다시 거둡니다.",
];
export function RemakeGuide() {
  const t = useText();
  return (
    <section className={`shell ${styles.section}`} id="play-guide" aria-labelledby="remake-guide-title">
      <div className={styles.heading}>
        <p className={styles.label}>{t("리메이크 구성")}</p>
        <h2 id="remake-guide-title">{t("사건 소개와 게임 규칙을 영상으로 확인하세요")}</h2>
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
        <h3 id="card-levels-title">{t("영어 수준별 카드 구성")}</h3>
        <p>
          {t(
            "학생의 영어 수준에 따라 한국어 카드와 영어 카드의 수를 조절합니다. 학년보다 학생이 실제로 할 수 있는 일을 보고 고르세요. 아래 장수는 첫 수업에서 쓸 기본값이며 수업을 해 보며 조정합니다.",
          )}
        </p>
        <div className={styles.levelGrid}>
          {levels.map((item) => (
            <article key={item.level}>
              <p className={styles.levelName}>
                <b>{t(item.level)}</b> {t(item.name)}
              </p>
              <p className={styles.levelWho}>{t(item.who)}</p>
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
          {t("교사용 카드 구성 지침 내려받기 (PDF·1쪽·한국어)")}
        </a>
      </section>
      <EpisodeTrailer id="academy-intro-film" />
      <div className={styles.videos}>
        {guides.map((guide) => (
          <article key={guide.id}>
            <video
              controls
              playsInline
              preload="none"
              width={1920}
              height={1080}
              poster={`/assets/going-home-20261006/${guide.id}-poster.webp`}
              aria-label={t(guide.title)}
            >
              <source src={`/assets/going-home-20261006/${guide.id}.mp4`} type="video/mp4" />
              <a href={`/assets/going-home-20261006/${guide.id}.mp4`}>{t("영상 파일 열기")}</a>
            </video>
            <div className={styles.caption}>
              <h3>{t(guide.title)}</h3>
              <span>{t(guide.note)}</span>
            </div>
            <p>{t(guide.body)}</p>
            <a
              className={styles.link}
              href={`https://project-dullg.github.io/two-key-ending/${guide.id}.html`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t("영상과 전체 내용 보기 ↗")}
            </a>
          </article>
        ))}
      </div>
      <p className={styles.language}>
        {t(
          "안내 영상과 대본은 한국어입니다. 영어 단서 카드 미리보기는 자료 페이지에서 확인할 수 있습니다.",
        )}
      </p>
    </section>
  );
}
