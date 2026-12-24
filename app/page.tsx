import Image from "next/image";
import { getLocale } from "next-intl/server";
import { localizeEnglishTree } from "@/lib/i18n/english-tree";
import Link from "@/components/i18n/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  Buildings,
  ChalkboardTeacher,
  MagnifyingGlass,
} from "@phosphor-icons/react/dist/ssr";
import { LearningEntry, type LearningEntryProps } from "@/components/english/learning-entry";
import { DebateScene } from "@/components/debate-scene";
import { EvidenceDesk } from "@/components/evidence-desk";
import { Header, Footer } from "@/components/site";
import { featuredGames } from "@/lib/featured-games";
import { fundingProjects } from "@/lib/funding";
import { formatActivityDate, photographedClasses } from "@/lib/activities";
import { didimterResidency, riseAward } from "@/lib/recognition";
import { homeFeaturedWorks, publishedWorks, works } from "@/lib/works";
import { pageMetadata } from "@/lib/metadata";
import { localizeMetadata } from "@/lib/i18n/server";
import styles from "./home.module.css";

export async function generateMetadata() {
  return localizeMetadata(
    pageMetadata("/", {
      title: "트위즈덤 | 단서로 토론하는 수업과 추리 게임",
      absoluteTitle: "트위즈덤 | 게임과 이야기로 배우는 곳",
      ogImage: "/assets/og/twisdom-site.png",
    }),
  );
}

const paths = [
  {
    href: "/academy",
    icon: ChalkboardTeacher,
    who: "영어학원 원장·교사",
    what: "초6~중1이 영어 단서로 토론하는 4차시 수업팩",
    go: "영어 수업팩 보기",
  },
  {
    href: "/activity",
    icon: Buildings,
    who: "학교·기관·행사 담당",
    what: "게임·AI 특강과 전시, 추리 콘텐츠 제작",
    go: "수업·전시 기록 보기",
  },
  {
    href: "/works",
    icon: MagnifyingGlass,
    who: "추리 게임을 찾는 분",
    what: "직접 만든 머더미스터리와 무료 웹게임",
    go: "추리 작품 보기",
  },
  {
    href: "/english",
    icon: BookOpenText,
    who: "영어를 연습할 분",
    what: "로그인 없이 시작하는 영어 이야기 학습",
    go: "무료 학습 시작하기",
  },
];

export default async function Home({ searchParams }: LearningEntryProps) {
  const locale = await getLocale();
  const echo = featuredGames["last-screening"];
  const published = publishedWorks();
  const shelf = [
    ...published.filter((work) => work.slug === "snake-carnival"),
    ...published.filter(
      (work) => work.slug !== "snake-carnival" && work.platform === "실물 보드게임",
    ),
    ...published.filter((work) => work.platform !== "실물 보드게임"),
  ];
  const boxes = homeFeaturedWorks.slice(0, 2);
  const physical = works.filter((work) => work.platform === "실물 보드게임").length;
  const raised = fundingProjects.reduce(
    (sum, project) => sum + Number(project.amount.replace(/\D/g, "")),
    0,
  );
  const classes = photographedClasses.filter((record) => record.type === "교육");
  const photos = classes.filter((record) => record.image.src.endsWith(".jpg")).slice(0, 2);
  return localizeEnglishTree(
    <>
      <Header />
      <main id="main-content">
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={`${styles.shell} ${styles.heroInner}`}>
            <div className={styles.heroCopy} data-hero>
              <p className={styles.heroEyebrow}>추리 보드게임과 영어 토론 수업팩</p>
              <h1 id="home-title">
                상자를 열면
                <br />
                <span className="pencil-mark">사건이 시작됩니다</span>
              </h1>
              <p className={styles.heroLead}>
                대본을 나눠 읽고 범인을 찾는 머더미스터리와 영어 단서로 토론하는 4차시 수업팩을
                만듭니다.
              </p>
              <div className={styles.heroActions}>
                <Link className="button button-dark" href="/academy">
                  영어 수업팩 보기
                  <ArrowRight size={18} weight="bold" aria-hidden="true" />
                </Link>
                <Link className="button button-outline" href="/works">
                  추리 작품 보기
                  <ArrowRight size={18} weight="bold" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className={styles.boxes}>
              {boxes.map((box) => (
                <Link key={box.slug} href={`/works/${box.slug}`}>
                  <Image
                    src={box.image}
                    alt={box.alt}
                    width={1000}
                    height={1000}
                    sizes="(max-width: 700px) 68vw, 460px"
                    priority
                  />
                </Link>
              ))}
            </div>
          </div>
          <EvidenceDesk />
        </section>

        <section className={styles.works} aria-labelledby="home-works-title">
          <div className={styles.shell}>
            <div className={styles.sectionHead}>
              <div>
                <h2 id="home-works-title">대본을 나눠 읽고 범인을 찾는 추리 게임</h2>
              </div>
              <p>
                각자 대본을 받아 자기 역할을 읽고, 단서 카드를 보며 이야기하다 범인을 고릅니다.
                집에서 친구·가족과 하는 작은 연극입니다.
              </p>
            </div>
            <ul className={styles.shelf} aria-label="공개한 머더미스터리 작품" data-stagger>
              {shelf.map((work, index) => (
                <li
                  key={work.slug}
                  data-platform={work.platform === "실물 보드게임" ? "box" : "app"}
                >
                  <Link href={`/works/${work.slug}`}>
                    <span className={styles.cover}>
                      <Image
                        src={work.image}
                        alt={work.alt}
                        width={1000}
                        height={1000}
                        sizes={
                          index === 0
                            ? "(max-width: 860px) 100vw, 448px"
                            : "(max-width: 860px) 50vw, 232px"
                        }
                      />
                    </span>
                    <strong>{work.title}</strong>
                    <small>
                      {work.players} · {work.duration}
                    </small>
                    {index === 0 && <p>{work.synopsis}</p>}
                  </Link>
                </li>
              ))}
            </ul>
            <div className={styles.worksCards}>
              <article className={styles.firstCard}>
                <Image
                  src="/assets/genre-guide/living-room-play.webp"
                  alt="거실 탁자에 둘러앉아 웃으며 이야기하는 네 사람"
                  width={720}
                  height={480}
                  sizes="(max-width: 760px) 100vw, 360px"
                />
                <div>
                  <span>처음 해 보는 분께</span>
                  <h3>머더미스터리는 어떻게 하는 놀이인가요?</h3>
                  <p>대본 읽기, 이야기 나누기, 범인 고르기. 세 단계를 그림으로 안내합니다.</p>
                  <Link href="/works#first-time">
                    처음 하는 법 보기
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </div>
              </article>
              <article className={styles.firstCard}>
                <Image
                  src={echo.image.src}
                  alt={echo.image.alt}
                  width={720}
                  height={405}
                  sizes="(max-width: 760px) 100vw, 360px"
                />
                <div>
                  <span>설치 없이 브라우저에서</span>
                  <h3>트위즈덤 웹게임</h3>
                  <p>추리 게임 잔향 탐정과 울릉마블, 짧은 퍼즐 게임을 바로 해 볼 수 있습니다.</p>
                  <Link href="/mini-projects">
                    웹게임 보기
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </div>
            <p className={styles.worksMore}>
              <Link className="button button-outline" href="/works">
                추리 작품 보기
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
              </Link>
            </p>
          </div>
        </section>

        <DebateScene variant="home" />

        <section className={styles.academyBand} aria-labelledby="home-academy-title">
          <div className={`${styles.shell} ${styles.academyInner}`}>
            <Image
              src="/assets/going-home-scenes/classroom-play.webp"
              alt="수업 중 단서 카드를 들고 근거를 말하는 학생과 손을 들어 반박하는 학생"
              width={1600}
              height={900}
              sizes="(max-width: 600px) 92vw, 320px"
            />
            <div className={styles.academyCopy}>
              <p className={styles.eyebrow}>영어학원·교육기관 대상 · 무료 사전 검토</p>
              <h2 id="home-academy-title">「집에 가고 싶어!」 수업팩을 먼저 살펴보세요</h2>
              <ul>
                <li>초6~중1</li>
                <li>4명 1팀</li>
                <li>4차시</li>
                <li>수준별 워크북 Level 1~3</li>
              </ul>
            </div>
            <div className={styles.academyActions}>
              <Link className="button button-dark" href="/academy/pilot#request">
                무료 검토팩 요청
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
              </Link>
              <Link href="/academy/sample">
                수업 자료 미리보기
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.paths} aria-labelledby="home-paths-title">
          <div className={styles.shell}>
            <h2 id="home-paths-title">어떤 일로 오셨나요</h2>
            <ul className={styles.pathList}>
              {paths.map(({ href, icon: Icon, who, what, go }) => (
                <li key={href}>
                  <Link href={href}>
                    <Icon size={22} aria-hidden="true" />
                    <strong>{who}</strong>
                    <span>{what}</span>
                    <em>
                      {go}
                      <ArrowRight size={16} weight="bold" aria-hidden="true" />
                    </em>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.trust} aria-labelledby="home-trust-title">
          <div className={`${styles.shell} ${styles.trustInner}`}>
            <div className={styles.trustCopy}>
              <h2 id="home-trust-title">
                직접 만들어 내놓고,
                <br />
                교실에서 가르쳐 본 팀
              </h2>
              <dl className={styles.figures}>
                <div>
                  <dt>직접 만든 머더미스터리</dt>
                  <dd>
                    <b>
                      {works.length}
                      <small>편</small>
                    </b>
                    <span>{`실물 보드게임 ${physical}편 · 앱 수록 ${works.length - physical}편`}</span>
                  </dd>
                </div>
                <div>
                  <dt>텀블벅 펀딩, 모두 목표 달성</dt>
                  <dd>
                    <b>
                      {fundingProjects.length}
                      <small>회</small>
                    </b>
                    <span>{`모인 금액 합계 ${raised.toLocaleString("ko-KR")}원`}</span>
                  </dd>
                </div>
                <div>
                  <dt>사진과 함께 공개한 수업 기록</dt>
                  <dd>
                    <b>
                      {photographedClasses.length}
                      <small>건</small>
                    </b>
                    <span>울릉고등학교 · 울릉군 · 온라인 강의</span>
                  </dd>
                </div>
              </dl>
              <p className={styles.badges}>
                <a href={riseAward.source} target="_blank" rel="noopener noreferrer">
                  {riseAward.title}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a href={didimterResidency.source} target="_blank" rel="noopener noreferrer">
                  {didimterResidency.title}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </p>
              <p className={styles.trustLinks}>
                <Link href="/activity">
                  제작·활동 기록 보기
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link href="/about">
                  트위즈덤 소개
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </p>
            </div>
            <div className={styles.prints}>
              {photos.map((record) => (
                <figure key={record.href}>
                  <Link href={record.href}>
                    <Image
                      src={record.image.src}
                      alt={record.image.alt}
                      width={640}
                      height={427}
                      sizes="(max-width: 760px) 80vw, 380px"
                    />
                  </Link>
                  <figcaption>
                    <time dateTime={record.date}>{formatActivityDate(record)}</time>
                    {record.title}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <LearningEntry searchParams={searchParams} home />

        <section className={styles.contact} aria-labelledby="home-contact-title">
          <div className={`${styles.shell} ${styles.contactInner}`}>
            <div>
              <p className={styles.eyebrow}>학교·기관·제작 협업</p>
              <h2 id="home-contact-title">특강이나 추리 콘텐츠 제작이 필요하신가요</h2>
              <p>
                대상과 일정, 원하시는 형태를 이메일로 보내 주시면 영업일 기준 1~2일 안에
                답변드립니다.
              </p>
            </div>
            <Image
              className={styles.contactArt}
              src="/assets/site-art/contact-letter-clean.webp"
              alt=""
              width={768}
              height={681}
              sizes="200px"
            />
            <div className={styles.contactActions}>
              <Link className="button button-outline" href="/contact">
                프로젝트·교육 문의
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
              </Link>
              <Link href="/studio">
                제작·협업 안내
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/materials">
                수강생 자료실
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>,
    locale,
  );
}
