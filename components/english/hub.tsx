"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { localizeEnglishTree } from "@/lib/i18n/english-tree";
import { translateText } from "@/lib/i18n/translate";
import { StudyNavigation } from "./study-navigation";
import { allEnglishContent } from "@/lib/english/catalog";
import { getEnglishWeek } from "@/lib/english/journal";
import {
  getEnglishHomePlan,
  getEnglishContentTotals,
  getEnglishCourseStart,
  getEnglishHomePreviewHref,
} from "@/lib/english/home-plan";
import { getEnglishContentGuide } from "@/lib/english/content-guides";
import type { EnglishPracticePack } from "@/lib/english/practice";
import { englishCourses } from "@/lib/english/courses";
import { getEnglishReviewQueue } from "@/lib/english/review-queue";
import Link from "@/components/i18n/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  Check,
  Clock,
  Flame,
  MessageCircle,
  Puzzle,
  ChevronDown,
  ChevronRight,
  NotebookPen,
  RotateCcw,
} from "lucide-react";
import { englishLevels, type EnglishLevel } from "@/lib/english/types";
import type { EnglishEpisodeSummary } from "@/lib/english/library";
import { getEnglishGrowth } from "@/lib/english/progress";
import { canChooseEnglishLevel } from "@/lib/english/session-ui";
import { useDisclosure } from "./use-disclosure";
import { useHubSession } from "./use-hub-session";
import styles from "./hub.module.css";

const expressionIndex = allEnglishContent.flatMap((item) => item.expressions);
const practiceArt = (format: string) => "/assets/english/practice-" + format + "-v2.webp";

const groups = [
  {
    kind: "conversation",
    title: "실전 회화",
    copy: "여행과 일상에서 주고받는 영어",
    icon: MessageCircle,
    count: allEnglishContent.filter(
      (item) =>
        item.format === "practice" &&
        (item as EnglishPracticePack).practiceFormat === "conversation",
    ).length,
  },
  {
    kind: "sentence",
    title: "문장과 표현",
    copy: "내 생각을 한 문장으로 만드는 연습",
    icon: Puzzle,
    count: allEnglishContent.filter(
      (item) =>
        item.format === "practice" && (item as EnglishPracticePack).practiceFormat === "sentence",
    ).length,
  },
  {
    kind: "reading",
    title: "읽기와 이해",
    copy: "짧은 글의 뜻을 읽고 내 말로 정리하기",
    icon: BookOpenText,
    count: allEnglishContent.filter(
      (item) =>
        item.format === "practice" && (item as EnglishPracticePack).practiceFormat === "reading",
    ).length,
  },
];

export function EnglishHub({
  episodes,
  home = false,
  initialLevel,
  checkSession,
}: {
  episodes: EnglishEpisodeSummary[];
  home?: boolean;
  initialLevel: EnglishLevel;
  checkSession: boolean;
}) {
  const locale = useLocale();
  const { ref: levelSettings } = useDisclosure();
  const { now, level, progress, account, notice, savingLevel, refresh, chooseLevel } =
    useHubSession(initialLevel, checkSession);
  const ready = account === "ready" && !!progress;
  const growth = ready ? getEnglishGrowth(progress, new Date(now)) : null;
  const showProgress =
    !!growth &&
    !!progress &&
    (growth.xp > 0 || growth.todayActivities > 0 || progress.activeDates.length > 0);
  const plan = getEnglishHomePlan(ready ? progress : null, level);
  const guide = getEnglishContentGuide(plan.content.id)!;
  const totals = getEnglishContentTotals(ready ? progress : null);
  const week = ready ? getEnglishWeek(progress, new Date(now)) : [];
  const reviewPlan = getEnglishReviewQueue(ready ? progress : null, expressionIndex, new Date(now));
  const planArt =
    plan.content.format === "practice"
      ? practiceArt(
          (plan.content as typeof plan.content & { practiceFormat: string }).practiceFormat,
        )
      : plan.content.image;
  const levels = englishLevels.find((item) => item.id === level)!;
  const planLabel =
    plan.reason === "continue"
      ? "멈춘 곳부터 이어서"
      : plan.reason === "course-next"
        ? "코스의 다음 차례"
        : plan.reason === "first-step"
          ? "부탁 한마디부터"
          : plan.reason === "replay"
            ? "다른 난이도로 다시 하기"
            : "처음 읽기 좋은 이야기";
  return localizeEnglishTree(
    <div className={styles.hub} data-home={home} id={home ? "english-entry" : undefined}>
      <div className={styles.shell}>
        {!home && <StudyNavigation level={level} />}
        <header className={styles.welcome}>
          <p className={styles.eyebrow}>{home ? "무료 영어 학습" : "트위즈덤 영어"}</p>
          <div className={styles.headline}>
            {home ? (
              <h2 id="english-title">이야기 속 단서를 풀며 배우는 영어</h2>
            ) : (
              <h1 id="english-title">이야기 속 단서를 풀며 배우는 영어</h1>
            )}
            <p>
              인물의 말을 듣고 읽은 뒤, 배운 표현으로 내 문장을 씁니다.
              {home && " 로그인 없이 바로 시작할 수 있습니다."}
            </p>
          </div>
          {home && (
            <Link className={`${styles.textLink} ${styles.allLink}`} href="/english">
              영어 학습 전체 보기 <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
          <details className={styles.levelSettings} ref={levelSettings} hidden={home}>
            <summary>
              내 난이도 <strong>{levels.label}</strong> <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <fieldset>
              <legend>다음 학습의 난이도</legend>
              {englishLevels.map((item) => (
                <label key={item.id}>
                  <input
                    type="radio"
                    name="english-level"
                    value={item.id}
                    checked={level === item.id}
                    disabled={!canChooseEnglishLevel(account, savingLevel)}
                    onChange={() => void chooseLevel(item.id)}
                  />
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.description}</small>
                  </span>
                </label>
              ))}
              <p>하던 학습은 저장된 난이도로 이어집니다. 학습 중에도 바꿀 수 있습니다.</p>
            </fieldset>
          </details>
        </header>
        {notice && (
          <p className={styles.notice} role="status">
            {notice}
          </p>
        )}
        {account === "error" && (
          <div className={styles.error} role="alert">
            <p>학습 기록을 불러오지 못했습니다. 체험은 계속할 수 있습니다.</p>
            <button onClick={() => void refresh()}>기록 다시 확인</button>
          </div>
        )}
        <div className={styles.dashboard} data-progress={showProgress}>
          <section className={styles.nextCard} aria-labelledby="next-learning-title">
            <div className={styles.nextCopy}>
              <span className={styles.pill}>{planLabel}</span>
              <h2 id="next-learning-title">{plan.content.title}</h2>
              <p>{showProgress ? guide.goal.ko : guide.sample[plan.level].ko}</p>
              <div className={styles.meta}>
                <span>
                  <Clock size={15} aria-hidden="true" />
                  {locale === "en" ? `About ${plan.content.minutes} min` : `예상 ${plan.content.minutes}분`}
                </span>
                <span>{englishLevels.find((item) => item.id === plan.level)?.label}</span>
                <span>{locale === "en" ? `${plan.total} ${plan.total === 1 ? "activity" : "activities"}` : `${plan.total}개 활동`}</span>
              </div>
              {plan.reason === "continue" && (
                <div className={styles.resumeProgress}>
                  <progress value={plan.count} max={plan.total} aria-label="이어 할 학습 진도" />
                  <span>
                    {plan.count}/{plan.total} 활동 완료
                  </span>
                </div>
              )}
              <Link
                className={styles.primaryButton}
                href={plan.href}
                aria-disabled={account === "loading"}
                onClick={(event) => {
                  if (account === "loading") event.preventDefault();
                }}
              >
                {account === "loading"
                  ? "학습 기록 확인 중"
                  : plan.reason === "continue"
                    ? "이어서 배우기"
                    : plan.reason === "replay"
                      ? "다시 연습하기"
                      : "학습 시작하기"}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link
                className={styles.textLink}
                href={"/english/library?focus=" + plan.content.id + "&level=" + plan.level}
              >
                시작 전에 살펴보기 <ChevronRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.nextArt}>
              <Image
                src={planArt}
                alt={
                  plan.content.format === "practice"
                    ? "일상에서 영어를 연습하는 장면"
                    : plan.content.imageAlt
                }
                fill
                priority
                sizes={
                  showProgress
                    ? "(max-width: 640px) 100vw, 440px"
                    : "(max-width: 640px) 100vw, (max-width: 1200px) 52vw, 640px"
                }
              />
            </div>
          </section>
          {ready && growth && showProgress ? (
            <aside className={styles.todayCard} aria-labelledby="journey-title" id="journey">
              <div className={styles.sectionLabel}>
                <h2 id="journey-title">오늘의 작은 성취</h2>
              </div>
              <div className={styles.goalNumber}>
                <strong>
                  {Math.min(growth.todayActivities, 3)}
                  <small> / 3</small>
                </strong>
                <span>장면 풀이와 표현 복습</span>
              </div>
              <progress
                value={Math.min(growth.todayActivities, 3)}
                max={3}
                aria-label="오늘의 학습 목표"
              />
              <p>
                {growth.todayActivities >= 3
                  ? "오늘 목표를 마쳤습니다. 다음 장면을 시작하거나 여기서 쉬어 가세요."
                  : "오늘의 목표는 활동 세 개입니다. 한 장면씩 시작해 보세요."}
              </p>
              <div className={styles.week} aria-label="최근 7일 학습 기록">
                {week.map((day) => (
                  <div key={day.day}>
                    <span
                      className={day.active ? styles.activeDay : ""}
                      title={day.day}
                      role="img"
                      aria-label={
                        day.day +
                        " · " +
                        translateText(day.active ? "학습한 날" : "쉬어 간 날", locale)
                      }
                    >
                      {day.active ? <Check size={15} aria-hidden="true" /> : "·"}
                    </span>
                    <small>
                      {new Intl.DateTimeFormat(locale === "en" ? "en-US" : "ko-KR", {
                        weekday: "narrow",
                        timeZone: "Asia/Seoul",
                      }).format(new Date(day.day + "T12:00:00Z"))}
                    </small>
                  </div>
                ))}
              </div>
              <div className={styles.growthRow}>
                <span>
                  <Flame size={15} aria-hidden="true" />
                  {growth.streak}일 연속
                </span>
                <span>
                  Lv.{growth.level} · {growth.xp} XP
                </span>
              </div>
              <Link className={styles.textLink} href="/english/journal">
                나의 기록과 배운 표현 <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </aside>
          ) : (
            <aside className={styles.guestGoal} id="journey" aria-live="polite">
              {account === "loading" ? (
                <span>학습 기록 확인 중</span>
              ) : ready ? (
                <>
                  <span>첫 활동을 마치면 진도와 배운 표현이 여기에 쌓입니다.</span>
                  <Link href="/english/journal">
                    나의 학습
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </>
              ) : account === "guest" ? (
                <>
                  <span>로그인 없이 시작할 수 있습니다. 진도를 저장하려면 먼저 로그인하세요.</span>
                  <Link href="/login?next=%2Fenglish">
                    로그인하고 기록 남기기
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </>
              ) : null}
            </aside>
          )}
        </div>
        {!home && (
          <>
        <div className={styles.learningTools}>
          <Link
            href={
              ready && reviewPlan.items.length ? "/english/review" : "/english/journal#expressions"
            }
          >
            <span className={styles.toolIcon}>
              <RotateCcw size={21} aria-hidden="true" />
            </span>
            <div>
              <strong>
                {ready && reviewPlan.items.length ? "지금 떠올릴 표현" : "내 표현 노트"}
              </strong>
              <p>
                {showProgress ? (
                  reviewPlan.items.length ? (
                    <>복습할 표현 {reviewPlan.items.length}개</>
                  ) : (
                    <>배운 표현 {totals.expressions}개</>
                  )
                ) : (
                  "배운 표현을 다시 듣고 복습합니다"
                )}
              </p>
            </div>
            <ChevronRight size={19} aria-hidden="true" />
          </Link>
          <Link href="/english/journal">
            <span className={styles.toolIcon}>
              <NotebookPen size={21} aria-hidden="true" />
            </span>
            <div>
              <strong>차곡차곡 쌓이는 학습</strong>
              <p>
                {showProgress ? (
                  locale === "en" ? (
                    `${totals.stories} stories · ${totals.practices} practice packs completed`
                  ) : (
                    <>
                      이야기 {totals.stories}편 · 집중 연습 {totals.practices}개 완료
                    </>
                  )
                ) : (
                  "마친 학습과 일주일 기록을 한눈에"
                )}
              </p>
            </div>
            <ChevronRight size={19} aria-hidden="true" />
          </Link>
        </div>
        <section className={styles.storySection} aria-labelledby="library-title" id="library">
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.kicker}>이야기 모험</span>
              <h2 id="library-title">단서를 따라가는 영어 이야기</h2>
              <p>인물의 부탁을 듣고 단서를 골라 다음 장면으로 넘어갑니다.</p>
            </div>
            <Link className={styles.textLink} href={"/english/library?kind=story&level=" + level}>
              이야기 모험 모두 보기 <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.storyGrid} data-stagger>
            {episodes.map((episode) => {
              const episodeGuide = getEnglishContentGuide(episode.id)!;
              const preview = getEnglishHomePreviewHref(
                episode.id,
                ready ? progress : null,
                level,
              )!;
              return (
                <article className={styles.storyCard} key={episode.id}>
                  <div className={styles.cardArt}>
                    <Image
                      src={episode.image}
                      alt={episode.imageAlt}
                      fill
                      sizes="(max-width: 640px) 85vw, (max-width: 900px) 50vw, 350px"
                    />
                    <span className={styles.genre}>{episode.genreLabel}</span>
                  </div>
                  <div className={styles.cardBody}>
                    <p className={styles.storyMeta}>
                      {locale === "en"
                        ? `${episode.chapterCount} ${episode.chapterCount === 1 ? "chapter" : "chapters"} · about ${episode.minutes} min`
                        : `${episode.chapterCount}장 · 예상 ${episode.minutes}분`}
                    </p>
                    <h3>
                      <Link href={preview} aria-label={episode.title + " 상세 보기"}>
                        {episode.title} <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </h3>
                    <p>{episodeGuide.fit.ko}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        <section
          className={styles.practiceSection}
          aria-labelledby="practice-library-title"
          id="practice"
        >
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.kicker}>집중 연습</span>
              <h2 id="practice-library-title">필요한 표현만 골라 연습하기</h2>
              <p>회화·문장·읽기 가운데 오늘 필요한 연습을 고르세요.</p>
            </div>
          </div>
          <div className={styles.practiceGrid} data-stagger>
            {groups.map((group) => {
              const Icon = group.icon;
              return (
                <Link
                  className={styles.practiceCard}
                  key={group.kind}
                  href={"/english/library?kind=" + group.kind + "&level=" + level}
                >
                  <div>
                    <Image
                      src={practiceArt(group.kind)}
                      alt=""
                      width={600}
                      height={400}
                      sizes="(max-width: 760px) 30vw, 350px"
                    />
                  </div>
                  <section>
                    <span className={styles.practiceIcon}>
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <h3>{group.title}</h3>
                    <p>{group.copy}</p>
                    <span className={styles.textLink}>
                      {group.count}개 연습 살펴보기 <ArrowRight size={16} aria-hidden="true" />
                    </span>
                  </section>
                </Link>
              );
            })}
          </div>
        </section>
        <section className={styles.courseSection} aria-labelledby="course-home-title">
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.kicker}>학습 코스</span>
              <h2 id="course-home-title">연습한 표현을 이야기에서 다시 쓰는 코스</h2>
              <p>짧은 연습과 이야기를 순서대로 묶었습니다.</p>
            </div>
            <Link className={styles.textLink} href={"/english/courses?level=" + level}>
              코스 목차 보기 <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className={styles.courseGrid} data-stagger>
            {englishCourses.map((course, index) => {
              const start = getEnglishCourseStart(course.id, ready ? progress : null, level)!;
              return (
                <article className={styles.courseCard} key={course.id}>
                  <span className={styles.courseNumber}>{String(index + 1).padStart(2, "0")}</span>
                  <h3 id={`course-${course.id}`}>{course.title.ko}</h3>
                  <p>{course.description.ko}</p>
                  <span className={styles.courseMeta}>
                    {locale === "en"
                      ? `${course.units.length} ${course.units.length === 1 ? "activity" : "activities"}`
                      : `활동 ${course.units.length}개`}
                    {showProgress && <> · {start.state.completedUnits}개 완료</>}
                  </span>
                  <Link
                    id={`open-${course.id}`}
                    aria-labelledby={`open-${course.id} course-${course.id}`}
                    href={"/english/courses?course=" + course.id + "&level=" + level + "#course-start"}
                    className={styles.textLink}
                  >
                    이 코스 살펴보기 <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
        <div className={styles.communityStrip}>
          <div>
            <MessageCircle size={24} aria-hidden="true" />
            <p>
              <strong>배운 표현 나누기</strong>
              <span>오늘 쓴 문장을 커뮤니티에 올리고 다른 사람의 문장도 읽어 보세요.</span>
            </p>
          </div>
          <Link href="/english/community">
            커뮤니티 가기 <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <p className={styles.recordNote}>
          XP와 레벨은 연습 기록입니다. 난이도는 내가 편한 수준으로 고르면 됩니다.
        </p>
          <p className={styles.studioLink}>
            추리 게임과 퍼즐도 즐기고 싶다면{" "}
            <Link href="/works">
              추리 게임 <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </p>
          </>
        )}
      </div>
    </div>,
    locale,
  );
}
