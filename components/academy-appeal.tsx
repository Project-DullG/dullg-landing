import { useLocale } from "next-intl";
import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import Link from "@/components/i18n/link";
import { useText } from "@/lib/i18n/use-text";
import { photographedClasses, formatActivityDate } from "@/lib/activities";
import styles from "./academy-appeal.module.css";
import { ClassroomPlay } from "./going-home-scenes";

const reasons = [
  {
    title: "정보가 네 사람에게 나뉘어 있습니다",
    body: "누구도 혼자서는 사건을 다 알 수 없습니다. 말수가 적은 학생에게도 자기 카드를 읽고 말할 차례가 돌아옵니다.",
  },
  {
    title: "영어는 시험지가 아니라 단서입니다",
    body: "해석하고 끝나는 문장이 없습니다. 카드 한 줄에 따라 의심이 커지기도 하고 풀리기도 해서, 학생은 문장을 끝까지 읽습니다.",
  },
  {
    title: "판단에는 근거가 따라옵니다",
    body: "‘그냥 그런 것 같아’로는 친구를 설득할 수 없습니다. 어느 카드의 어느 문장인지 짚어 말하고, 마지막에는 글로 적습니다.",
  },
];

/** Why a mystery game: three facts about how the lesson is built, not promised outcomes. */
export function AcademyReasons() {
  const t = useText();
  return (
    <section className={styles.reasons} aria-labelledby="academy-reasons-title">
      <div className={styles.shell}>
        <div className={styles.head}>
          <p className={styles.kicker}>{t("왜 추리 게임으로 가르치나요")}</p>
          <h2 id="academy-reasons-title">{t("모두가 말해야 풀리는 수업")}</h2>
        </div>
        <ol className={styles.reasonList} data-stagger>
          {reasons.map((reason, index) => (
            <li key={reason.title}>
              <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
              <h3>{t(reason.title)}</h3>
              <p>{t(reason.body)}</p>
            </li>
          ))}
        </ol>
        <ClassroomPlay />
      </div>
    </section>
  );
}

/** One workbook activity per lesson, shortened from the Level 2 workbook. Never shows the truth. */
export function LessonSheet({ lesson, className = "" }: { lesson: 1 | 2 | 3 | 4; className?: string }) {
  const t = useText();
  const body = [
    <>
      <header>
        <span>{t("1단원 · 어휘·문법·배경")}</span>
        <b>{t("준비")}</b>
      </header>
      <dl className={styles.rows} lang="en">
        <div>
          <dt>motive</dt>
          <dd>a reason for doing something</dd>
        </div>
        <div>
          <dt>trace</dt>
          <dd>a small sign that something was there</dd>
        </div>
        <div>
          <dt>had + p.p.</dt>
          <dd>
            The keys <span className={styles.mark}>had disappeared</span>.
          </dd>
        </div>
      </dl>
    </>,
    <>
      <header>
        <span>{t("2단원 · 읽기와 이해")}</span>
        <b>{t("읽기")}</b>
      </header>
      <p className={styles.essay} lang="en">
        Q. What do the two keys open?
        <br />
        <span className={styles.mark}>the test cabinet</span> and{" "}
        <span className={styles.mark}>the phone locker</span>
      </p>
      <p className={styles.note}>{t("이야기는 게임이 시작되는 장면에서 멈춥니다")}</p>
    </>,
    <>
      <header>
        <span>{t("3단원 · 게임")}</span>
        <b>{t("추리")}</b>
      </header>
      <dl className={styles.rows} lang="en">
        <div>
          <dt>Judgment</dt>
          <dd>
            <i className={styles.blank} />
          </dd>
        </div>
        <div>
          <dt>Next move</dt>
          <dd>
            <span className={styles.mark}>ask</span> · check · keep secret
          </dd>
        </div>
        <div>
          <dt>Final vote</dt>
          <dd>
            <i className={styles.blank} />
          </dd>
        </div>
      </dl>
    </>,
    <>
      <header>
        <span>{t("4단원 · 진상과 사건 보고서")}</span>
        <b>{t("쓰기")}</b>
      </header>
      <p className={styles.essay} lang="en">
        <span className={styles.mark}>Motive:</span> The person who took the keys wanted{" "}
        <i className={styles.blank} />. <span className={styles.mark}>My judgment:</span> During
        the game, I thought <i className={styles.blank} /> because <i className={styles.blank} />.
      </p>
    </>,
  ][lesson - 1];
  return (
    <div className={`${styles.sheet} ${lesson === 4 ? styles.final : ""} ${className}`}>{body}</div>
  );
}

/** What a student keeps: one workbook, four lessons, the last one written in English. */
export function StudentArtifacts() {
  const t = useText();
  return (
    <section className={styles.artifacts} aria-labelledby="academy-artifacts-title">
      <div className={styles.shell}>
        <div className={styles.head}>
          <p className={styles.kicker}>{t("학생에게 남는 것")}</p>
          <h2 id="academy-artifacts-title">
            {t("네 번의 수업이 끝나면")}
            <br />
            {t("학생 손에 워크북 한 권이 남습니다")}
          </h2>
          <p className={styles.lead}>
            {t(
              "어휘로 준비하고, 게임 직전까지 이야기를 읽고, 게임 중에는 판단을 적고, 게임이 끝나면 진상을 확인해 영어 사건 보고서를 씁니다. 같은 사건을 수준에 따라 Level 1~3 워크북으로 나눴습니다.",
            )}
          </p>
        </div>

        <ol className={styles.sheets}>
          {([1, 2, 3, 4] as const).map((lesson) => (
            <li key={lesson}>
              <LessonSheet lesson={lesson} />
            </li>
          ))}
        </ol>
        <p className={styles.caption}>
          {t(
            "Level 2 워크북의 활동을 줄여 옮긴 예시입니다. 4단원은 게임과 엔딩이 끝난 뒤에만 펼치며, 사건의 진상은 여기에 담지 않았습니다.",
          )}
        </p>
      </div>
    </section>
  );
}

/** Classes the team has already run with games and AI, read from the activity log. */
export function ClassroomRecord() {
  const t = useText();
  const en = useLocale() === "en";
  return (
    <section className={styles.record} aria-labelledby="academy-record-title">
      <div className={styles.shell}>
        <div className={styles.recordHead}>
          <div>
            <p className={styles.kicker}>{t("교실에서 먼저")}</p>
            <h2 id="academy-record-title">
              {en
                ? `${photographedClasses.length} published class records with photos`
                : `사진과 함께 공개한 수업 기록 ${photographedClasses.length}건`}
            </h2>
          </div>
          <p className={styles.lead}>
            {t(
              "아래는 게임과 AI를 활용한 창업·진로 수업 기록입니다. 영어 미스터리 수업팩은 이 경험을 바탕으로 첫 파일럿을 준비하고 있습니다.",
            )}
          </p>
        </div>
        <ul className={styles.classes} data-stagger>
          {photographedClasses.map((record) => (
            <li key={record.href}>
              <Link href={record.href}>
                <span className={styles.photo}>
                  <Image
                    src={record.image.src}
                    alt={t(record.image.alt)}
                    width={480}
                    height={320}
                    sizes="(max-width: 760px) 50vw, 25vw"
                  />
                </span>
                <time dateTime={record.date.split("/")[0]}>{t(formatActivityDate(record))}</time>
                <strong>
                  {t(record.title)}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </strong>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
