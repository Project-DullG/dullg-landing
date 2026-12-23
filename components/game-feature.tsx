import { Fragment } from "react";
import Image from "next/image";
import Link from "@/components/i18n/link";
import { useText } from "@/lib/i18n/use-text";
import { featuredGames, type FeaturedGameId } from "@/lib/featured-games";
import styles from "./game-feature.module.css";
export function GameFeature({
  id,
  play = false,
  stacked = false,
}: {
  id: FeaturedGameId;
  play?: boolean;
  /** Picture on top, for a two-up showcase. */
  stacked?: boolean;
}) {
  const t = useText();
  const game = featuredGames[id];
  const href = play ? game.play.href : game.href;
  const label = t(play ? game.play.label : "게임 살펴보기");
  return (
    <article id={id} className={stacked ? `${styles.card} ${styles.stacked}` : styles.card}>
      <Image
        className={styles.art}
        {...game.image}
        alt={t(game.image.alt)}
        sizes={stacked ? "(max-width: 900px) 100vw, 560px" : "(max-width:700px) 100vw, 55vw"}
      />
      <div className={styles.body}>
        <span className={styles.tag}>{t(game.tag)}</span>
        {play ? <h1>{t(game.title)}</h1> : <h2>{t(game.title)}</h2>}
        {game.paragraphs.map((lines, index) => (
          <p key={index}>
            {lines.map((line, lineIndex) => (
              <Fragment key={line}>
                {lineIndex > 0 && <br />}
                {t(line)}
              </Fragment>
            ))}
          </p>
        ))}
        {play && id === "last-screening" && <p>{t("한국어 · 범죄와 사망 묘사 · PC 권장")}</p>}
        {play && game.play.kind === "document" ? (
          <a className={styles.link} href={href}>
            {label} →
          </a>
        ) : (
          <Link className={styles.link} href={href}>
            {label} →
          </Link>
        )}
      </div>
    </article>
  );
}
