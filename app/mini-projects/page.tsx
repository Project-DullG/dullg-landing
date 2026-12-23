import { GameFeature } from '@/components/game-feature';
import { UlleungMarbleFeature } from "@/components/ulleung-marble-feature";
import { StudentGameShowcase } from "@/components/student-game-showcase";
import { useText } from "@/lib/i18n/use-text";
import { localizeMetadata } from "@/lib/i18n/server";
import { PageFrame } from "@/components/site";
import { PageIntro } from "@/components/page-intro";
import { MiniProjectGrid } from "@/components/mini-games/project-grid";
import { pageMetadata } from "@/lib/metadata";
import styles from "@/components/mini-games/games.module.css";
import { miniProjects, isArcadeGame } from "@/lib/mini-projects";
export async function generateMetadata() {
  return localizeMetadata(pageMetadata("/mini-projects"));
}
export default function MiniProjectsPage() {
  const t = useText();
  const groups = [
    {
      id: "puzzle-games",
      title: "퍼즐·카드 게임",
      projects: miniProjects.filter((p) => !isArcadeGame(p.slug) && p.category !== "arcade"),
    },
    {
      id: "arcade-games",
      title: "짧은 미니 게임",
      projects: miniProjects.filter((p) => isArcadeGame(p.slug) || p.category === "arcade"),
    },
  ];
  return (
    <PageFrame>
      <PageIntro
        title={t("웹게임 · 미니 프로젝트")}
        description="설치 없이 브라우저에서 바로 해보는 추리·퍼즐 웹게임입니다."
      >
        <span className={styles.seriesMeta}>
          <span>{t("브라우저 바로 실행")}</span>
        </span>
      </PageIntro>
      <nav className="shell section-jumps" aria-label={t("웹게임")}>
        <a href="#last-screening">{t("잔향 탐정")}</a>
        <a href="#ulleung-marble">{t("울릉마블")}</a>
        <a href="#puzzle-games">{t("퍼즐·카드")}</a>
        <a href="#arcade-games">{t("미니 게임")}</a>
        <a href="#student-games-title">{t("학생 작품")}</a>
      </nav>
      <section className={`shell ${styles.showcase}`} aria-label={t("대표 웹게임")}>
        <GameFeature id="last-screening" stacked />
        <UlleungMarbleFeature stacked />
      </section>
      <div className={`shell ${styles.collection}`}>
        {t(
          groups.map((group) => (
            <section className={styles.group} aria-labelledby={group.id} key={group.id}>
              <div className={styles.groupHead}>
                <h2 id={group.id}>{t(group.title)}</h2>
                <span>
                  {t(group.projects.length)}
                  {t("종")}
                </span>
              </div>
              <MiniProjectGrid projects={group.projects} />
            </section>
          )),
        )}
      </div>
      <StudentGameShowcase />
    </PageFrame>
  );
}
