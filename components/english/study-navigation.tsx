"use client";
import { useDisclosure } from "./use-disclosure";
import { useLocale } from "next-intl";
import { usePathname } from "next/navigation";
import {
  House,
  Search,
  Map,
  NotebookPen,
  RotateCcw,
  MessageCircle,
  MoreHorizontal,
  Lightbulb,
} from "lucide-react";
import Link from "@/components/i18n/link";
import { translateText } from "@/lib/i18n/translate";
import type { EnglishLevel } from "@/lib/english/types";
import {
  currentNavigation,
  journal,
  studyLinks,
  studyNavigation,
  studyTools,
} from "@/lib/navigation";
import styles from "./study-navigation.module.css";

const icons = {
  home: House,
  search: Search,
  map: Map,
  journal: NotebookPen,
  review: RotateCcw,
  community: MessageCircle,
  design: Lightbulb,
};

export function StudyNavigation({
  className = "",
  level,
}: {
  className?: string;
  level?: EnglishLevel;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const active = currentNavigation(pathname, studyNavigation);
  const { ref: tools, dismiss: dismissTools } = useDisclosure();

  return (
    <nav
      className={styles.navigation + " " + className}
      aria-label={translateText("영어 학습 메뉴", locale)}
    >
      {studyLinks.map(({ href, label, icon }) => {
        const Icon = icons[icon];
        return (
          <Link
            key={href}
            className={styles.tab}
            href={level && href !== journal.href ? href + "?level=" + level : href}
            aria-current={active === href ? "page" : undefined}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{translateText(label, locale)}</span>
          </Link>
        );
      })}
      <details ref={tools} className={styles.tools} key={pathname}>
        <summary
          className={styles.tab}
          aria-description={translateText("추가 학습 메뉴", locale)}
          data-active={studyTools.some(({ href }) => href === active)}
        >
          <MoreHorizontal size={18} aria-hidden="true" />
          <span>{translateText("더보기", locale)}</span>
        </summary>
        <div className={styles.toolMenu}>
          {studyTools.map(({ href, label, icon }) => {
            const Icon = icons[icon];
            return (
              <Link
                key={href}
                href={href}
                aria-current={active === href ? "page" : undefined}
                onClick={dismissTools}
              >
                <Icon size={18} aria-hidden="true" />
                {translateText(label, locale)}
              </Link>
            );
          })}
        </div>
      </details>
    </nav>
  );
}
