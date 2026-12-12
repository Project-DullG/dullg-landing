type Visibility = Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">;
type FocusSource = Pick<Window, "addEventListener" | "removeEventListener">;

/** One tab return can emit pageshow, visibilitychange and focus in different orders. */
export function refreshOnReturn(
  run: () => void,
  doc: Visibility = document,
  win: FocusSource = window,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let left = false;
  const away = () => {
    left = true;
    clearTimeout(timer);
  };
  const resume = () => {
    if (!left || doc.visibilityState !== "visible") return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (doc.visibilityState !== "visible") return;
      left = false;
      run();
    }, 80);
  };
  const onVisibility = () => (doc.visibilityState === "visible" ? resume() : away());
  const restored = (event: PageTransitionEvent) => {
    if (!event.persisted) return;
    left = true;
    resume();
  };
  win.addEventListener("blur", away);
  win.addEventListener("focus", resume);
  win.addEventListener("pageshow", restored);
  doc.addEventListener("visibilitychange", onVisibility);
  return () => {
    clearTimeout(timer);
    win.removeEventListener("blur", away);
    win.removeEventListener("focus", resume);
    win.removeEventListener("pageshow", restored);
    doc.removeEventListener("visibilitychange", onVisibility);
  };
}
