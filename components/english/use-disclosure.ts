"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/** Escape restores focus; outside clicks leave focus on their intended destination. */
export function useDisclosure() {
  const pathname = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);

  function dismiss() {
    const panel = ref.current;
    if (!panel?.open) return;
    panel.open = false;
    panel.querySelector("summary")?.focus({ preventScroll: true });
  }

  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const onOutside = (event: Event) => {
      if (panel.open && event.target instanceof Node && !panel.contains(event.target)) {
        panel.open = false;
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && panel.open) {
        event.preventDefault();
        dismiss();
      }
    };
    document.addEventListener("click", onOutside, true);
    document.addEventListener("focusin", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onOutside, true);
      document.removeEventListener("focusin", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [pathname]);

  return { ref, dismiss };
}
