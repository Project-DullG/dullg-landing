"use client";

import { useEffect, useRef, useState } from "react";
import { readReviewFile } from "@/lib/episode-review-file";
import styles from "./review.module.css";

type Props = { en: boolean; recheckAction: () => Promise<boolean> };

export function ReviewDesk({ en, recheckAction }: Props) {
  const [file, setFile] = useState<string | null>(null);
  const [mode, setMode] = useState<
    "empty" | "checking" | "open" | "covered" | "invalid" | "expired"
  >("empty");
  const epoch = useRef(0);
  const picker = useRef<HTMLInputElement>(null);
  const choose = useRef<HTMLButtonElement>(null);
  const cover = useRef<HTMLButtonElement>(null);
  const desk = useRef<HTMLIFrameElement>(null);
  const active = mode === "open";

  useEffect(() => {
    function cancel() {
      epoch.current++;
    }
    function clear() {
      cancel();
      if (desk.current) desk.current.hidden = true;
      setFile(null);
      setMode("empty");
    }
    function hide() {
      if (!document.hidden) return;
      epoch.current++;
      if (desk.current) desk.current.hidden = true;
      setMode((state) =>
        state === "open" ? "covered" : state === "checking" ? (file ? "covered" : "empty") : state,
      );
    }
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", clear);
    return () => {
      cancel();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", clear);
    };
  }, [file]);

  async function open(selected?: File) {
    const run = ++epoch.current;
    setMode("checking");
    // No file, file name, digest or classroom information crosses this boundary.
    const ok = await recheckAction().catch(() => false);
    if (run !== epoch.current) return;
    if (!ok) {
      setFile(null);
      setMode("expired");
      return;
    }
    const source = selected ? await readReviewFile(selected).catch(() => null) : file;
    if (run !== epoch.current) return;
    if (!source) {
      setFile(null);
      setMode("invalid");
      return;
    }
    setFile(source);
    setMode("open");
    requestAnimationFrame(() => cover.current?.focus({ preventScroll: true }));
  }

  function close() {
    epoch.current++;
    setFile(null);
    setMode("empty");
    requestAnimationFrame(() => choose.current?.focus());
  }

  return (
    <main id="main-content" data-still className={styles.room}>
      <div className={styles.bar}>
        <a href={en ? "/en/episode" : "/episode"} referrerPolicy="no-referrer">
          {en ? "Back to episode" : "사건 소개로 돌아가기"}
        </a>
        {active && (
          <button ref={cover} type="button" onClick={() => setMode("covered")}>
            {en ? "Cover screen" : "화면 가리기"}
          </button>
        )}
        {file && (
          <button type="button" onClick={close}>
            {en ? "Close and clear" : "닫고 비우기"}
          </button>
        )}
      </div>
      {!active && (
        <section className={styles.start} aria-labelledby="review-title">
          <p className={styles.tag}>
            {en ? "Host only · Korean edition" : "진행자 전용 · 집에 가고 싶어!"}
          </p>
          <h1 id="review-title">{en ? "Evidence map and class review" : "진실지도와 수업 대조"}</h1>
          <p>
            {en
              ? "Stop screen sharing first. The file contains the solution and private roles."
              : "정답과 역할별 비밀이 들어 있습니다. 화면 공유부터 꺼 주세요."}
          </p>
          {!file && (
            <p>
              {en
                ? "Select the original teacher HTML file (v5), not a class log. The website does not provide a copy."
                : "미리 받은 교사용 HTML 원본(v5)을 선택하세요. 수업 기록이나 압축 파일이 아닙니다."}
            </p>
          )}
          <div role="status">
            {mode === "invalid" && (
              <p className={styles.warn}>
                {en
                  ? "This is not the original v5 file. Check the file and try again."
                  : "지정된 원본과 다른 파일입니다. 교사용 v5 HTML을 다시 선택하세요."}
              </p>
            )}
            {mode === "expired" && (
              <p className={styles.warn}>
                {en
                  ? "Cannot confirm your host session. Return to the episode and sign in again."
                  : "진행자 로그인을 확인할 수 없습니다. 사건 소개로 돌아가 다시 로그인하세요."}
              </p>
            )}
            {mode === "checking" && (
              <p>{en ? "Checking access and file…" : "권한과 파일을 확인하고 있어요."}</p>
            )}
            {mode === "covered" && (
              <p>
                {en
                  ? "The screen is covered. Check your surroundings before resuming."
                  : "화면을 가렸습니다. 주변을 확인한 뒤 다시 여세요."}
              </p>
            )}
          </div>
          {mode !== "expired" &&
            (file ? (
              <button
                className={styles.primary}
                type="button"
                disabled={mode === "checking"}
                onClick={() => void open()}
              >
                {en ? "Resume" : "이어서 열기"}
              </button>
            ) : (
              <>
                <input
                  hidden
                  type="file"
                  accept=".html,text/html"
                  ref={picker}
                  onChange={(e) => {
                    const next = e.currentTarget.files?.[0];
                    e.currentTarget.value = "";
                    if (next) void open(next);
                  }}
                />
                <button
                  className={styles.primary}
                  type="button"
                  disabled={mode === "checking"}
                  ref={choose}
                  onClick={() => picker.current?.click()}
                >
                  {en ? "Choose teacher HTML file" : "교사용 HTML 선택"}
                </button>
              </>
            ))}
          <small>
            {en
              ? "Only your host session is checked online. The file stays in this tab. Close and clear or reload to remove it from the viewer."
              : "서버에서는 진행자 권한만 확인합니다. 파일은 이 탭에서만 읽으며, ‘닫고 비우기’를 누르거나 새로고침하면 화면에서 지워집니다."}
          </small>
        </section>
      )}
      {file && (
        <iframe
          ref={desk}
          hidden={!active}
          className={styles.frame}
          title={en ? "Evidence map in Korean" : "진실지도와 수업 대조"}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          srcDoc={file}
        />
      )}
    </main>
  );
}
