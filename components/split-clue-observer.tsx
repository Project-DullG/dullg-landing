"use client";

import { useEffect } from "react";

/**
 * Fallback for browsers without CSS scroll-driven animations: watches four
 * checkpoints along the track and sets data-step="1".."4" on the section.
 * Does nothing on phones and tablets or when the reader prefers reduced motion,
 * so the scene stays a plain, fully visible four-step layout there.
 */
export function SplitClueObserver({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root || !("IntersectionObserver" in window)) return;
    if (typeof CSS !== "undefined" && CSS.supports?.("animation-timeline: view()")) return;
    const roomy = window.matchMedia(
      "(min-width: 1001px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)",
    );
    if (!roomy.matches) return;

    const marks = Array.from(root.querySelectorAll<HTMLElement>("[data-clue-step]"));
    if (!marks.length) return;
    root.dataset.step = "1";
    root.dataset.enhanced = "io";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const step = (entry.target as HTMLElement).dataset.clueStep;
          if (step) root.dataset.step = step;
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    marks.forEach((mark) => observer.observe(mark));
    const release = () => {
      if (roomy.matches) return;
      observer.disconnect();
      delete root.dataset.enhanced;
      delete root.dataset.step;
    };
    roomy.addEventListener("change", release);
    return () => {
      observer.disconnect();
      roomy.removeEventListener("change", release);
      delete root.dataset.enhanced;
      delete root.dataset.step;
    };
  }, [rootId]);
  return null;
}
