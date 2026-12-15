"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import styles from "./mystery-guide-easy.module.css";

// Defer every clip until requested, including on browsers without a data-saver signal.
let activeClip: HTMLVideoElement | null = null;

export function StepClip({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const en = useLocale() === "en";
  const action = playing ? (en ? "Pause" : "일시 정지") : (en ? "Play" : "재생");

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    });
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
      if (activeClip === video) activeClip = null;
    };
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      return;
    }
    activeClip?.pause();
    activeClip = video;
    setFailed(false);
    void video.play().catch((error) => {
      if (error.name !== "AbortError") setFailed(true);
    });
  }

  return (
    <>
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <button className={styles.clipButton} type="button" onClick={toggle} aria-label={action + ": " + label}>
        {action}
      </button>
      {failed && <span className={styles.clipError} role="alert">{en ? "Video unavailable" : "영상을 재생할 수 없습니다"}</span>}
    </>
  );
}
