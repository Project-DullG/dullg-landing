import Image from "next/image";
import { useText } from "@/lib/i18n/use-text";
import { SplitClueObserver } from "./split-clue-observer";
import styles from "./split-clue-scroll.module.css";

// The four lines are the same published sample talk used in DebateScene.
const seats = [
  {
    name: "차하린",
    image: "chaharin",
    line: "카드에 ‘this Saturday’라고 적혀 있어. 세준이 생일이 이번 토요일이라는 거지.",
  },
  {
    name: "한도경",
    image: "handokyung",
    line: "오늘 재시험을 못 보면 토요일에 보충반에 다시 나와야 하잖아. 그럼 세준이는 생일 모임에 못 가.",
  },
  {
    name: "박세준",
    image: "parksejun",
    line: "그건 내가 열쇠를 가져갔다는 증거가 아니야. 그 쪽지는 지원이 영어책 사이에 있었잖아.",
  },
  {
    name: "윤지원",
    image: "yoonjiwon",
    line: "토요일에 못 나오는 사람이 세준이 하나일까? 넷 다 재시험 대상이야. 다른 이유도 세워 보자.",
  },
] as const;

const steps = ["사건", "나눠 받기", "말하기", "보고서"];

/**
 * "The clue is split four ways": on a roomy screen the board stays in place
 * while the track scrolls and the four steps arrive in order. On small
 * screens, with reduced motion, or without scripting it is a plain layout
 * that reads top to bottom in the same order.
 */
export function SplitClueScroll() {
  const t = useText();
  const rootId = "split-clue";
  return (
    <section id={rootId} className={styles.section} aria-labelledby="split-clue-title" data-still>
      <SplitClueObserver rootId={rootId} />
      <div className={styles.shell}>
        <div className={styles.head}>
          <p className={styles.kicker}>{t("4명 1팀으로 하는 이유")}</p>
          <h2 id="split-clue-title">
            {t("네 사람에게 나뉘는 단서,")}
            <br />
            <span className="pencil-mark">{t("말해야")}</span> {t("풀리는 수업")}
          </h2>
          <p className={styles.lead}>
            {t(
              "학생은 자기 인물 시트와 짐 카드만 받습니다. 사건을 풀려면 내 카드를 읽어 주고, 친구의 카드를 물어봐야 합니다.",
            )}
          </p>
        </div>
      </div>

      <div className={styles.track}>
        <div className={styles.sticky}>
          <div className={`${styles.shell} ${styles.board}`}>
            <ol className={styles.steps} aria-hidden="true">
              {steps.map((step, index) => (
                <li key={step} className={styles[`mark${index + 1}`]}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {t(step)}
                </li>
              ))}
            </ol>

            <div className={styles.grid}>
              <figure className={styles.scene}>
                <span className={styles.frame}>
                  <Image
                    src="/assets/going-home-scenes/friday-710.webp"
                    alt={t("금요일 저녁 학원 3층 자습실, 지친 얼굴로 서로를 살피는 네 학생")}
                    width={1600}
                    height={900}
                    sizes="(max-width: 760px) 100vw, 420px"
                  />
                  <span className={styles.stamp} aria-hidden="true">
                    FRI 19:10
                  </span>
                </span>
                <figcaption>
                  <strong>{t("금요일 저녁 7시 10분")}</strong>
                  {t("재시험을 시작하려던 원장님이 빈 열쇠고리를 발견했습니다. 자료함 열쇠와 핸드폰함 열쇠가 함께 사라졌습니다.")}
                </figcaption>
              </figure>

              <ol className={styles.seats} role="list">
                {seats.map((seat, index) => (
                  <li key={seat.name} className={`${styles.seat} ${styles[`seat${index + 1}`]}`}>
                    <div className={styles.who}>
                      <span className={styles.avatar}>
                        <Image
                          src={`/assets/academy-remake/${seat.image}.webp`}
                          alt=""
                          width={300}
                          height={300}
                          sizes="56px"
                        />
                      </span>
                      <span>
                        <strong>{t(seat.name)}</strong>
                        <small>{t("인물 시트 8쪽 · 짐 카드 3장")}</small>
                      </span>
                    </div>
                    <p className={styles.line}>{t(seat.line)}</p>
                  </li>
                ))}
              </ol>

              <div className={styles.report}>
                <span>{t("4차시에 쓰는 영어 사건 보고서")}</span>
                <p lang="en">
                  I think <i>____</i> took the keys. First, card <i>____</i> says <i>____</i>.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className={styles.marks} aria-hidden="true">
          <span data-clue-step="1" />
          <span data-clue-step="2" />
          <span data-clue-step="3" />
          <span data-clue-step="4" />
        </div>
      </div>

      <div className={styles.shell}>
        <p className={styles.note}>
          {t(
            "공개된 단서 카드와 시놉시스로 꾸민 예시 대화입니다. 실제 학생 발언이 아니며, 사건의 정답은 공개하지 않습니다.",
          )}
        </p>
      </div>
    </section>
  );
}
