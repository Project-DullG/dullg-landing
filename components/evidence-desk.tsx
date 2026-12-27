"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowsClockwise } from "@phosphor-icons/react";
import { useText } from "@/lib/i18n/use-text";
import styles from "./evidence-desk.module.css";

export function EvidenceDesk() {
  const t = useText();
  const [flipped, setFlipped] = useState(false);
  const toggle = () => setFlipped((value) => !value);
  return (
    <div className={styles.desk}>
      <div className={styles.stage} data-flipped={flipped}>
        <div className={styles.pile}>
          <Image
            className={styles.rulebook}
            src="/assets/academy-remake/cover.webp"
            alt=""
            width={944}
            height={1330}
            sizes="240px"
          />
          {/* The button below is the control; clicking the card is a shortcut for the mouse. */}
          <div className={styles.card} onClick={toggle}>
            <div className={styles.cardInner}>
              <div className={`${styles.face} ${styles.back}`} aria-hidden={flipped}>
                <Image
                  src="/assets/academy-remake/card-back.webp"
                  alt={t("뒤집혀 있는 단서 카드. 윤지원 소지품 2")}
                  width={408}
                  height={650}
                  sizes="240px"
                  priority
                />
              </div>
              <div className={`${styles.face} ${styles.front}`} aria-hidden={!flipped} lang="en">
                <p className={styles.owner}>Yoon Jiwon Item 2</p>
                <p className={styles.cardTitle}>English Book and Note</p>
                <p>
                  A small card is tucked <mark>between the pages of the English book.</mark>
                </p>
                <blockquote>
                  “It’s my birthday <mark>this Saturday</mark>, so I’m meeting a few friends. If
                  you’re free, do you want to come too?”
                </blockquote>
                <p>
                  At the bottom, “<mark>– Sejun</mark>” is written in small letters.
                </p>
                <p className={styles.cardFoot}>{t("공개 단서 카드 · 윤지원 소지품 2")}</p>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.memo} id="desk-memo">
          <p className={styles.tag}>{t("「집에 가고 싶어!」 영어 수업팩")}</p>
          <h2>{t("사라진 열쇠, 누가 가져갔을까요?")}</h2>
          <p className={styles.time}>{t("사건 메모 · 금요일 19:10")}</p>
          <p className={styles.base}>
            {t(
              "재시험 직전에 자료함 열쇠와 핸드폰함 열쇠가 사라졌다. 오늘 시험을 못 보면 넷&nbsp;다 토요일 보충반에 나와야 한다.",
            )}
          </p>
          <button
            type="button"
            className={styles.flip}
            aria-pressed={flipped}
            aria-controls="desk-memo"
            onClick={toggle}
          >
            <ArrowsClockwise size={18} weight="bold" aria-hidden="true" />
            <span className={styles.flipLabel}>
              <span aria-hidden={flipped}>{t("단서 카드 뒤집기")}</span>
              <span aria-hidden={!flipped}>{t("카드 다시 덮기")}</span>
            </span>
          </button>
          <dl className={styles.lines} hidden={!flipped}>
            <div>
              <dt>{t("처음 든 생각")}</dt>
              <dd>
                <span className={styles.guess} aria-hidden={!flipped}>
                  {t("토요일이 생일인 세준이가 가져갔다.")}
                </span>
              </dd>
            </div>
            <div>
              <dt>{t("다시 읽은 단서")}</dt>
              <dd>
                <span className={styles.twist} aria-hidden={!flipped}>
                  {t("쪽지는 지원이의 영어책 사이에 있었다. 재시험 대상은 넷 모두다.")}
                </span>
              </dd>
            </div>
          </dl>
          <p className={styles.lesson}>
            {t("한 장으로는 풀리지 않습니다.")}{" "}
            <strong>{t("네 사람이 서로 묻고 말해야 풀립니다.")}</strong>
          </p>
          <a className={styles.more} href="#debate">
            {t("이 단서로 하는 토론 보기")}
          </a>
          <p className={styles.fine}>
            {t("공개 단서 카드로 꾸민 예시입니다. 사건의 정답은 공개하지 않습니다.")}
          </p>
          <p className={styles.status} role="status">
            {flipped
              ? t(
                  "단서 카드를 뒤집었습니다. 처음 든 생각, 토요일이 생일인 세준이가 가져갔다. 다시 읽은 단서, 쪽지는 지원이의 영어책 사이에 있었다. 재시험 대상은 넷 모두다.",
                )
              : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
