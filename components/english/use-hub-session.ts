"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { EnglishLevel, EnglishProgress } from "@/lib/english/types";
import { refreshOnReturn } from "@/lib/english/refresh-on-return";
import {
  canChooseEnglishLevel,
  ENGLISH_SESSION_TIMEOUT_MS,
  readEnglishSession,
  replaceEnglishPlayerLevel,
  type EnglishSessionState,
} from "@/lib/english/session-ui";

export function useHubSession(initialLevel: EnglishLevel, checkSession: boolean) {
  const [now, setNow] = useState(0);
  const [level, setLevel] = useState<EnglishLevel>(initialLevel);
  const [progress, setProgress] = useState<EnglishProgress | null>(null);
  const [account, setAccount] = useState<EnglishSessionState>(checkSession ? "loading" : "guest");
  const [notice, setNotice] = useState("");
  const [savingLevel, setSavingLevel] = useState(false);
  const accountKey = useRef<string | null>(null);
  const readController = useRef<AbortController | null>(null);
  const guestLevel = useRef<EnglishLevel>(initialLevel);
  const accountState = useRef<EnglishSessionState>(account);
  const levelSaving = useRef(false);
  const refreshAfterSave = useRef(false);

  const refresh = useCallback(async () => {
    if (levelSaving.current) {
      refreshAfterSave.current = true;
      return;
    }
    readController.current?.abort();
    const read = new AbortController();
    readController.current = read;
    // Guests can start during a background check. Hide account data until reverified.
    if (accountState.current !== "guest") {
      accountState.current = "loading";
      setAccount("loading");
    }
    try {
      const data = await readEnglishSession({ signal: read.signal });
      if (read.signal.aborted) return;
      if (!data) {
        accountKey.current = null;
        accountState.current = "guest";
        setProgress(null);
        setAccount("guest");
        setLevel(guestLevel.current);
        return;
      }
      accountKey.current = data.accountKey;
      accountState.current = "ready";
      setNow(Date.now());
      setProgress(data.progress);
      setLevel(data.progress.preferredLevel);
      setAccount("ready");
    } catch {
      if (read.signal.aborted) return;
      accountKey.current = null;
      accountState.current = "error";
      setProgress(null);
      setAccount("error");
    }
  }, []);

  useEffect(() => {
    const first = checkSession ? window.setTimeout(() => void refresh(), 0) : undefined;
    const stop = refreshOnReturn(() => void refresh());
    return () => {
      window.clearTimeout(first);
      readController.current?.abort();
      stop();
    };
  }, [checkSession, refresh]);

  useEffect(() => {
    if (account !== "ready") return;
    const tick = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(tick);
  }, [account]);

  async function chooseLevel(next: EnglishLevel) {
    if (!canChooseEnglishLevel(accountState.current, levelSaving.current)) return;
    guestLevel.current = next;
    setLevel(next);
    setNotice("");
    const key = accountKey.current;
    if (!key || accountState.current !== "ready") {
      replaceEnglishPlayerLevel(window, next);
      return;
    }
    levelSaving.current = true;
    setSavingLevel(true);
    try {
      const response = await fetch("/api/english/progress", {
        method: "POST",
        signal: AbortSignal.timeout(ENGLISH_SESSION_TIMEOUT_MS),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "level", level: next, accountKey: key }),
      });
      if (!response.ok) {
        setNotice(
          response.status === 409 || response.status === 401
            ? "계정이 바뀌었거나 로그인이 만료되어 기록을 다시 확인합니다."
            : "난이도를 저장하지 못했어요. 잠시 후 다시 선택해 주세요.",
        );
        refreshAfterSave.current = true;
        return;
      }
      const data = (await response.json()) as { progress: EnglishProgress };
      if (accountKey.current === key) setProgress(data.progress);
    } catch {
      setNotice("난이도를 저장하지 못했어요. 선택한 난이도로 체험은 계속할 수 있습니다.");
    } finally {
      levelSaving.current = false;
      setSavingLevel(false);
      if (refreshAfterSave.current) {
        refreshAfterSave.current = false;
        void refresh();
      }
    }
  }

  return { now, level, progress, account, notice, savingLevel, refresh, chooseLevel };
}
