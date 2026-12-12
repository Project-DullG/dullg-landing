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
        </a>
        {canOpen && <form method="post" action="/api/episode-room">
          <button type="submit" className={styles.host}>{en ? "Host a practice room" : "진행자 방 만들기"}</button>
        </form>}
        {!canOpen && <Link className={styles.rules} href="/academy#remake-guide-title">{en ? "Watch the rules" : "게임 설명 영상 보기"}</Link>}
      </div>
      <div className={styles.help}>{en ? "Enter the eight-character code from your host and a nickname." : "진행자가 알려 준 방 번호 8자리와 별명만 있으면 돼요."}</div>
      {canOpen && <Link className={styles.rules} href="/academy#remake-guide-title">{en ? "Watch the rules" : "게임 설명 영상 보기"}</Link>}
    </div>
  );
}
