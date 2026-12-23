"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A folded block that opens by itself when the address points at it or at
 * anything inside it (for example /academy#remake-guide-title or #tools),
 * so links from other pages keep landing on visible content.
 */
export function AcademyFold({
  summary,
  className,
  children,
}: {
  summary: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const reveal = () => {
      const details = ref.current;
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!details || !id) return;
      const target = document.getElementById(id);
      if (!target || !(details.contains(target) || target.contains(details))) return;
      if (!details.open) {
        details.open = true;
        requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
      }
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);
  return (
    <details ref={ref} className={className}>
      <summary>{summary}</summary>
      {children}
    </details>
  );
}
