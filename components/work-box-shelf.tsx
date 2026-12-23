import { useText } from "@/lib/i18n/use-text";
import { getWorkStatus, publishedWorks } from "@/lib/works";
import { getWorkRetailer } from "@/lib/work-retailers";
import { WorkBoxShelfClient, type ShelfWork } from "./work-box-shelf-client";
import styles from "./work-box-shelf.module.css";

/**
 * The published boxes standing on a shelf. Picking one lifts it and lays its details on the
 * tray below. Every text is translated here so the client part ships no dictionary lookups.
 * The full index under this section keeps all works readable without JavaScript.
 */
export function WorkBoxShelf() {
  const t = useText();
  const items: ShelfWork[] = publishedWorks().map((work) => {
    const retailer = getWorkRetailer(work.slug);
    return {
      slug: work.slug,
      title: t(work.title),
      image: work.image,
      alt: t(work.alt),
      status: t(getWorkStatus(work)),
      players: t(work.players),
      duration: t(work.duration),
      platform: t(work.platform),
      synopsis: t(work.synopsis),
      detailLabel: t(`${work.title} 상세 보기`),
      purchase: retailer ? { href: retailer.url, label: t(retailer.actionLabel) } : null,
    };
  });
  if (!items.length) return null;
  return (
    <section className={styles.section} aria-labelledby="work-shelf-title">
      <div className={styles.shell}>
        <div className={styles.head}>
          <p className={styles.kicker}>{t("작품 선반")}</p>
          <h2 id="work-shelf-title">
            <span className="pencil-mark">{t("상자를 하나")}</span> {t("꺼내 보세요")}
          </h2>
          <p className={styles.hint}>
            {t("상자를 누르면 아래에 줄거리와 인원, 시간이 나옵니다. 좌우 화살표 키로도 옮길 수 있습니다.")}
          </p>
        </div>
        <WorkBoxShelfClient
          items={items}
          labels={{
            group: t("머더미스터리 상자 고르기"),
            players: t("인원"),
            duration: t("시간"),
            platform: t("형태"),
            detail: t("작품 자세히 보기"),
          }}
        />
      </div>
    </section>
  );
}
