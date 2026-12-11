"use client";
import { useText } from "@/lib/i18n/use-text";
import { ArrowUpRight, CheckCircle } from "@phosphor-icons/react";
import Link from "@/components/i18n/link";
import { useState, useRef } from "react";
import { BRAND, emailHref } from "@/lib/site-config";
type State = "idle" | "submitting" | "success" | "error" | "fallback";
type Draft = { academy: string; contact: string; interest: string };
type ErrorField = "academy" | "contact" | "interest" | "consent" | null;
const SUBMIT_URL = `https://formsubmit.co/ajax/${BRAND.email}`;
const SUBMIT_TIMEOUT_MS = 20000;

/** FormSubmit answers 200 even when it drops a message, so only an explicit success counts. */
export function submissionAccepted(status: number, body: unknown): boolean {
  if (status < 200 || status >= 300) return false;
  if (!body || typeof body !== "object") return false;
  const success = (body as { success?: unknown }).success;
  return success === true || success === "true";
}

export function requestMailto(subject: string, lines: string[]): string {
  return `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    lines.join("\n"),
  )}`;
}
export function FormSection() {
  const t = useText();
  const [state, setState] = useState<State>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [errorField, setErrorField] = useState<ErrorField>(null);
  const [draft, setDraft] = useState<Draft>({ academy: "", contact: "", interest: "" });
  const [copied, setCopied] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  function showFieldError(field: Exclude<ErrorField, null>, message: string) {
    setErrorMsg(message);
    setErrorField(field);
    setState("error");
    requestAnimationFrame(() => {
      const control = formRef.current?.elements.namedItem(field);
      if (control instanceof HTMLElement) control.focus();
    });
  }
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg("");
    setErrorField(null);
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("_honey")) {
      setState("success");
      return;
    }
    // 클라이언트 유효성 검사
    const requiredFields: [string, string][] = [
      ["academy", "기관명을 입력해주세요."],
      ["contact", "연락처 또는 이메일을 입력해주세요."],
      ["interest", "관심 유형을 선택해주세요."],
    ];
    for (const [field, message] of requiredFields) {
      if (!data.get(field)) {
        showFieldError(field as Exclude<ErrorField, "consent" | null>, message);
        return;
      }
    }
    const contact = String(data.get("contact")).trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const phoneDigits = contact.replace(/\D/g, "");
    const isPhone = phoneDigits.length >= 9 && phoneDigits.length <= 11;
    if (!isEmail && !isPhone) {
      showFieldError("contact", "연락 가능한 휴대전화 번호 또는 이메일 주소를 확인해주세요.");
      return;
    }
    if (!data.get("consent")) {
      showFieldError("consent", "개인정보 수집·이용에 동의해주세요.");
      return;
    }
    const current: Draft = {
      academy: String(data.get("academy")).trim(),
      contact,
      interest: String(data.get("interest")),
    };
    setDraft(current);
    setCopied(false);
    setState("submitting");
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
    try {
      const res = await fetch(SUBMIT_URL, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          기관명: data.get("academy"),
          연락처: data.get("contact"),
          관심유형: data.get("interest"),
          동의: "예",
          제출시각: new Date().toISOString(),
          _subject: `[${BRAND.name}] 검토팩 요청 - ${data.get("academy")}`,
          _template: "box",
          _captcha: "false",
        }),
      });
      const body = await res.json().catch(() => null);
      if (!submissionAccepted(res.status, body)) throw new Error("not accepted");
      setState("success");
    } catch {
      setErrorField(null);
      setErrorMsg("");
      setState("fallback");
    } finally {
      window.clearTimeout(timer);
    }
  }
  const mailSubject = t(`[${BRAND.name}] ${draft.interest || "검토팩 요청"} - ${draft.academy}`);
  const mailLines = [
    `${t("기관명")}: ${draft.academy}`,
    `${t("연락처 또는 이메일")}: ${draft.contact}`,
    `${t("관심 유형")}: ${t(draft.interest)}`,
  ];
  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(mailLines.join("\n"));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  if (state === "fallback") {
    return (
      <div className="apply-form form-fallback" role="alert">
        <h3>{t("요청이 아직 전달되지 않았습니다")}</h3>
        <p>
          {t(
            "자동 접수 서버가 응답하지 않습니다. 입력하신 내용은 그대로 남아 있으니, 아래 버튼으로 메일을 보내 주시면 같은 방식으로 안내드립니다.",
          )}
        </p>
        <dl className="form-fallback-summary">
          {mailLines.map((line) => {
            const [label, ...rest] = line.split(": ");
            return (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{rest.join(": ")}</dd>
              </div>
            );
          })}
        </dl>
        <a className="button button-dark" href={requestMailto(mailSubject, mailLines)}>
          {t("메일로 요청 보내기")}
          <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
        </a>
        <div className="form-fallback-actions">
          <button type="button" className="button button-light" onClick={copyDraft}>
            {t(copied ? "내용을 복사했습니다" : "내용 복사하기")}
          </button>
          <button type="button" className="button button-light" onClick={() => setState("idle")}>
            {t("다시 시도하기")}
          </button>
        </div>
        <small>
          {t("받는 주소:")}
          <a href={emailHref}>{t(BRAND.email)}</a>
        </small>
      </div>
    );
  }
  if (state === "success") {
    return (
      <div className="apply-form form-success" role="status" aria-live="polite">
        <div className="form-success-icon" aria-hidden="true">
          <CheckCircle size={42} weight="fill" />
        </div>
        <h3>{t("요청이 접수되었습니다")}</h3>
        <p>{t("영업일 1~2일 내 입력하신 연락처로 샘플 자료를 보내드립니다.")}</p>
        <p className="form-success-contact">
          {t("추가 문의:")}
          <a href={emailHref}>{t(BRAND.email)}</a>
        </p>
        <button type="button" className="button button-light" onClick={() => setState("idle")}>
          {t("다른 요청 보내기")}
        </button>
      </div>
    );
  }
  return (
    <form
      ref={formRef}
      className="apply-form"
      onSubmit={handleSubmit}
      noValidate
      aria-label={t("무료 검토팩 요청 양식")}
    >
      <input
        type="text"
        name="_honey"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: -9999, opacity: 0 }}
      />
      <h3>{t("무료 검토팩 요청")}</h3>
      <p className="apply-form-intro">
        {t(
          "구매나 파일럿 참여 의무가 없습니다. 영업일 기준 1~2일 내 입력하신 연락처로 안내드립니다.",
        )}
      </p>

      <label htmlFor="af-academy">
        {t("기관명")}
        {t(" ")}
        <span className="field-required" aria-label={t("필수")}>
          *
        </span>
        <input
          id="af-academy"
          name="academy"
          type="text"
          placeholder={t("학원 또는 공부방 이름")}
          defaultValue={draft.academy}
          autoComplete="organization"
          required
          aria-invalid={errorField === "academy"}
          aria-describedby={errorField === "academy" ? "apply-form-error" : undefined}
          disabled={state === "submitting"}
        />
      </label>

      <label htmlFor="af-contact">
        {t("연락처 또는 이메일")}
        {t(" ")}
        <span className="field-required" aria-label={t("필수")}>
          *
        </span>
        <input
          id="af-contact"
          name="contact"
          type="text"
          placeholder={t("휴대전화 또는 이메일 주소")}
          defaultValue={draft.contact}
          autoComplete="on"
          required
          aria-invalid={errorField === "contact"}
          aria-describedby={errorField === "contact" ? "apply-form-error" : undefined}
          disabled={state === "submitting"}
        />
      </label>

      <label htmlFor="af-interest">
        {t("관심 유형")}
        {t(" ")}
        <span className="field-required" aria-label={t("필수")}>
          *
        </span>
        <select
          id="af-interest"
          name="interest"
          defaultValue={draft.interest}
          required
          aria-invalid={errorField === "interest"}
          aria-describedby={errorField === "interest" ? "apply-form-error" : undefined}
          disabled={state === "submitting"}
        >
          <option value="" disabled>
            {t("선택해주세요")}
          </option>
          <option value="무료 검토팩 요청">{t("무료 검토팩 요청")}</option>
          <option value="파일럿 운영 문의">{t("파일럿 운영 문의")}</option>
          <option value="일반 문의">{t("일반 문의")}</option>
        </select>
      </label>

      {t(
        state === "error" && errorMsg && (
          <p id="apply-form-error" className="form-error" role="alert">
            {t(errorMsg)}
          </p>
        ),
      )}

      <label className="consent" htmlFor="af-consent">
        <input
          type="checkbox"
          id="af-consent"
          name="consent"
          required
          aria-invalid={errorField === "consent"}
          aria-describedby={errorField === "consent" ? "apply-form-error" : undefined}
          disabled={state === "submitting"}
        />
        <span>
          {t(
            "검토팩 발송 및 파일럿 준비 안내를 위한 개인정보(기관명\u00B7연락처) 수집\u00B7이용에 동의합니다.",
          )}
          {t(" ")}
          <Link href="/privacy">{t("개인정보 처리 안내")}</Link>
        </span>
      </label>

      <button
        className="button button-dark"
        type="submit"
        disabled={state === "submitting"}
        aria-busy={state === "submitting"}
      >
        {t(
          state === "submitting" ? (
            <>
              <span className="btn-spinner" aria-hidden="true" />
              {t("전송 중...")}
            </>
          ) : (
            <>
              {t("무료 검토팩 요청")}
              <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
            </>
          ),
        )}
      </button>

      <small>
        {t("영업일 1~2일 내 답변 \u00B7 직접 문의:")}
        <a href={emailHref}>{t(BRAND.email)}</a>
      </small>
    </form>
  );
}
