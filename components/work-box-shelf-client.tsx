"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import Link from "@/components/i18n/link";
import styles from "./work-box-shelf.module.css";

export type ShelfWork = {
  slug: string;
  title: string;
  image: string;
  alt: string;
  status: string;
  players: string;
  duration: string;
  platform: string;
  synopsis: string;
  detailLabel: string;
  purchase: { href: string; label: string } | null;
};

type Labels = { group: string; players: string; duration: string; platform: string; detail: string };

const pad = (value: number) => String(value).padStart(2, "0");

export function WorkBoxShelfClient({ items, labels }: { items: ShelfWork[]; labels: Labels }) {
  const [selected, setSelected] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const active = items[selected] ?? items[0];

  const choose = (index: number, focus = false) => {
    setSelected(index);
    const button = buttons.current[index];
    if (!button) return;
    if (focus) button.focus({ preventScroll: true });
    // Keeps the chosen box inside the swipeable row on narrow screens.
    const row = button.parentElement;
    if (row && row.scrollWidth > row.clientWidth) {
      const left = button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2;
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      row.scrollTo({ left, behavior: still ? "auto" : "smooth" });
    }
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = items.length - 1;
    const next =
      event.key === "ArrowRight"
        ? index === last ? 0 : index + 1
        : event.key === "ArrowLeft"
          ? index === 0 ? last : index - 1
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? last
              : -1;
    if (next < 0) return;
    event.preventDefault();
    choose(next, true);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.stage}>
        <span className={styles.counter} aria-hidden="true">
          {pad(selected + 1)} / {pad(items.length)}
        </span>
        <div className={styles.row} role="group" aria-label={labels.group}>
          {items.map((work, index) => (
            <button
              key={work.slug}
              ref={(el) => {
                buttons.current[index] = el;
              }}
              type="button"
              className={styles.box}
              aria-pressed={index === selected}
              aria-controls="work-shelf-tray"
              onClick={() => choose(index)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <span className={styles.object}>
                <span className={styles.face}>
                  <Image
                    src={work.image}
                    alt=""
                    width={320}
                    height={320}
                    sizes="(max-width: 960px) 132px, 150px"
                  />
                </span>
              </span>
              <span className={styles.boxTitle}>{work.title}</span>
            </button>
          ))}
        </div>
        <div className={styles.plank} aria-hidden="true" />
      </div>

      <div id="work-shelf-tray" className={styles.trayRegion} aria-live="polite">
        <article key={active.slug} className={styles.tray}>
          <Link
            href={`/works/${active.slug}`}
            className={styles.cover}
            aria-label={active.detailLabel}
          >
            <Image
              src={active.image}
              alt={active.alt}
              width={640}
              height={640}
              sizes="(max-width: 760px) 220px, 300px"
            />
          </Link>
          <div className={styles.body}>
            <p className={styles.status}>{active.status}</p>
            <h3>{active.title}</h3>
            <dl className={styles.facts}>
              <div>
                <dt>{labels.players}</dt>
                <dd>{active.players}</dd>
              </div>
              <div>
                <dt>{labels.duration}</dt>
                <dd>{active.duration}</dd>
              </div>
              <div>
                <dt>{labels.platform}</dt>
                <dd>{active.platform}</dd>
              </div>
            </dl>
            <p className={styles.synopsis}>{active.synopsis}</p>
            <div className={styles.actions}>
              <Link className="button button-dark" href={`/works/${active.slug}`}>
                {labels.detail}
                <ArrowRight size={17} weight="bold" aria-hidden="true" />
              </Link>
              {active.purchase && (
                <a
                  className={styles.purchase}
                  href={active.purchase.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {active.purchase.label}
                </a>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
