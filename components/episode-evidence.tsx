"use client";

import { useLocale } from "next-intl";
import { useRef, useState } from "react";
import styles from "./episode-evidence.module.css";

// Intro facts only. This is a reading exercise, not a replay of a room.
const ko = {
  label: "한 줄 추리 · 집에 가고 싶어!",
  title: "7시 10분, 무슨 일이 있었을까요?",
  lead: "먼저 답을 고른 뒤, 기록을 한 줄 더 읽어 보세요. 어떤 말이 판단의 근거가 됐나요?",
  step: ["처음 판단", "기록을 읽은 뒤", "두 판단 비교"],
  clue: [
    "금요일 저녁 7시 10분. 늘 그 자리에 있던 열쇠 두\u00a0개가 보이지 않는다.",
    "재시험을 시작하려던 원장님이 저녁 7시 10분에 빈 열쇠고리를 발견했습니다.",
  ],
  question: ["이 시각은 무엇을 뜻한다고 생각하나요?", "기록으로 확인할 수 있는 건 어디까지일까요?"],
  options: ["열쇠를 가져간 시각", "열쇠가 없다는 걸 발견한 시각", "아직 판단하기 어려워요"],
  next: "다음 기록 읽기",
  compare: "처음 판단과 비교하기",
  reset: "처음부터 다시",
  change: "처음 판단 다시 고르기",
  saved: "처음 고른 답",
  evidence: "다시 읽을 말",
  word: "발견했습니다",
  same: "같은 판단을 유지했어요",
  different: "처음과 다르게 골랐어요",
  limit:
    "7시 10분은 원장님이 빈 열쇠고리를 발견한 때입니다. 누가 언제 열쇠를 가져갔는지는 이 기록만으로 알 수 없어요.",
  ask: [
    "가져간 순간을 본 사람도 있었을까요?",
    "그 전에 두 열쇠를 마지막으로 본 사람에게 무엇을 묻고 싶나요?",
    "확실히 아는 사실과 아직 모르는 일을 하나씩 말해 볼까요?",
  ],
  reason: "어느 표현을 근거로 골랐나요?",
  follow: "다음 토론 질문",
  progress: "추리 기록",
  notice: "연습방과 별개로 진행하며, 답은 저장하거나 전송하지 않아요.",
};
const en: typeof ko = {
  label: "One clue · I Want to Go Home!",
  title: "What happened at 7:10?",
  lead: "Make a first choice, then read one more line. Even if you keep your answer, you may have a different reason.",
  step: ["First thought", "After reading", "Compare"],
  clue: [
    "Friday, 7:10 p.m. Both keys are missing from their usual spot.",
    "At 7:10 p.m., the director was about to start the retest and noticed that the key ring was empty.",
  ],
  question: ["What do you think the time refers to?", "What does the record actually establish?"],
  options: [
    "When the keys were taken",
    "When someone noticed the keys were missing",
    "I’m not sure yet",
  ],
  next: "Read the next line",
  compare: "Compare my choices",
  reset: "Start over",
  change: "Edit first choice",
  saved: "First choice",
  evidence: "A word to revisit",
  word: "noticed",
  same: "You kept your answer",
  different: "You changed your answer",
  limit:
    "The director noticed the empty key ring at 7:10. That line alone tells us neither who took the keys nor when.",
  ask: [
    "Did anyone see the keys being taken?",
    "What would you ask the last person who saw both keys?",
    "Can you name one fact we know and one thing we still don’t know?",
  ],
  reason: "Which words led you to that choice?",
  follow: "Discuss next",
  progress: "Reasoning exercise",
  notice: "Separate from the practice room. Your choices are not sent or saved.",
};

export function EpisodeEvidence() {
  const text = useLocale() === "en" ? en : ko;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([-1, -1]);
  const heading = useRef<HTMLHeadingElement>(null);
  function move(to: number) {
    if (to === 0) setAnswers(step === 1 ? [answers[0], -1] : [-1, -1]);
    setStep(to);
    requestAnimationFrame(() => {
      const target = heading.current;
      target?.focus({ preventScroll: true });
      if (
        target &&
        (target.getBoundingClientRect().top < 90 ||
          target.getBoundingClientRect().bottom > window.innerHeight - 64)
      ) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
  }
  const finished = step === 2;
  return (
    <section data-still className={styles.paper} id="reasoning" aria-labelledby="evidence-title">
      <div className={styles.copy}>
        <p className={styles.label}>{text.label}</p>
        <h2 id="evidence-title">{text.title}</h2>
        <p>{text.lead}</p>
        <ol aria-label={text.progress} className={styles.steps}>
          {text.step.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined}>
              <span aria-hidden="true">0{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>
        <small>{text.notice}</small>
      </div>
      <div className={styles.note}>
        <h3 ref={heading} tabIndex={-1}>
          {finished ? (answers[0] === answers[1] ? text.same : text.different) : text.step[step]}
        </h3>
        {finished ? (
          <>
            <dl className={styles.compare}>
              {answers.map((a, i) => (
                <div key={i}>
                  <dt>{text.step[i]}</dt>
                  <dd>{text.options[a]}</dd>
                </div>
              ))}
            </dl>
            <p className={styles.explain}>
              <b>
                {text.evidence} · “{text.word}”
              </b>
              {text.limit}
            </p>
            <p className={styles.ask}>
              <b>{text.follow}</b>
              {answers[0] === answers[1] && answers[1] === 1 ? text.reason : text.ask[answers[1]]}
            </p>
            <button type="button" className={styles.link} onClick={() => move(0)}>
              {text.reset}
            </button>
          </>
        ) : (
          <>
            {step === 1 && (
              <p className={styles.first}>
                {text.saved} · {text.options[answers[0]]}
              </p>
            )}
            <blockquote>{text.clue[step]}</blockquote>
            <fieldset key={step}>
              <legend>{text.question[step]}</legend>
              {text.options.map((option, i) => (
                <label key={i} className={answers[step] === i ? styles.selected : undefined}>
                  <input
                    type="radio"
                    name={`reading-choice-${step}`}
                    autoComplete="off"
                    value={i}
                    checked={answers[step] === i}
                    onChange={() => setAnswers((old) => old.map((v, n) => (step === n ? i : v)))}
                  />
                  {option}
                </label>
              ))}
            </fieldset>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.next}
                disabled={answers[step] === -1}
                onClick={() => move(step + 1)}
              >
                {step ? text.compare : text.next}
              </button>
              {step === 1 && (
                <button type="button" className={styles.link} onClick={() => move(0)}>
                  {text.change}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
