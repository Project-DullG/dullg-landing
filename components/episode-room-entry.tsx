import { getLocale } from "next-intl/server";
import Link from "@/components/i18n/link";
import { canOpenEpisodeRoom, episodeOrigin } from "@/lib/episode-room";
import styles from "./episode-room-entry.module.css";

export async function EpisodeRoomEntry() {
  const origin = episodeOrigin();
  if (!origin) return null;
  const en = (await getLocale()) === "en";
  const canOpen = await canOpenEpisodeRoom();
  return (
    <div className={styles.join}>
      <div className={styles.buttons}>
        <a href={origin + "/play"} className={styles.play} referrerPolicy="no-referrer">
          {en ? "Join a practice room (Korean)" : "온라인 연습방 참여하기"}
          <span aria-hidden="true" className={styles.arrow}>→</span>
        </a>
        {canOpen && <form method="post" action="/api/episode-room">
          <button type="submit" className={styles.host}>{en ? "Host a practice room" : "진행자 방 만들기"}</button>
        </form>}
      </div>
      <div className={styles.help}>{en ? "Use the 8-character room code and a nickname, not your real name." : "방 번호 8자리와 별명만 있으면 돼요."}</div>
      <div className={styles.resources}>
        <Link className={styles.rules} href="/academy#remake-guide-title" prefetch={false}>{en ? "Watch the rules" : "게임 설명 영상 보기"}</Link>
        <a className={styles.rules} href="#reasoning">{en ? "Try the exercise" : "한 줄 추리 해보기"}</a>
        {canOpen && <a className={styles.workspace} href={en ? "/en/episode/review" : "/episode/review"} referrerPolicy="no-referrer">
          {en ? "Host only · Evidence map (Korean)" : "진행자 전용 · 진실지도와 수업 대조"}
        </a>}
      </div>
    </div>
  );
}
