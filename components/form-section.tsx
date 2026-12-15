"use client";
import { useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, CheckCircle } from "@phosphor-icons/react";
import Link from "@/components/i18n/link";
import { useText } from "@/lib/i18n/use-text";
import { checkInquiry, inquiryInterests } from "@/lib/inquiry";
import {
  blankInquiryDraft,
  createInquiryAttempt,
  type InquiryDraft,
  type InquiryOutcome,
} from "@/lib/inquiry-intake";
import { BRAND, emailHref } from "@/lib/site-config";

type Screen = InquiryOutcome | { kind: "editing" | "submitting" };
export function requestMailto(subject: string, lines: string[]): string {
  return `${emailHref}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

export function FormSection() {
  const t = useText();
  const [state, setState] = useState<Screen>({ kind: "editing" });
  const [draft, setDraft] = useState(blankInquiryDraft);
  const [attempt, setAttempt] = useState(() => createInquiryAttempt());
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const pending = state.kind === "submitting";
  const recovering =
    state.kind === "invalid" || state.kind === "unconfirmed" || state.kind === "conflict";
  const errorField = state.kind === "invalid" ? state.field : undefined;

  function update<K extends keyof InquiryDraft>(key: K, value: InquiryDraft[K]) {
    setDraft((old) => ({ ...old, [key]: value }));
    setCopyState("idle");
  }
  function focusField(name: string) {
    requestAnimationFrame(() => {
      const control = formRef.current?.elements.namedItem(name);
      if (control instanceof HTMLElement) control.focus();
    });
  }
  function startNew() {
    formRef.current?.reset();
    setDraft(blankInquiryDraft());
    setAttempt(createInquiryAttempt());
    setCopyState("idle");
    setState({ kind: "editing" });
    focusField("academy");
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const entries = {
      academy: String(data.get("academy") ?? ""),
      contact: String(data.get("contact") ?? ""),
      interest: String(data.get("interest") ?? ""),
      consent: data.get("consent") === "on",
    };
    setDraft(entries);
    setCopyState("idle");
    if (data.get("_honey")) {
      setState({ kind: "invalid", message: "요청 형식을 확인해 주세요." });
      return;
    }
    const checked = checkInquiry(entries);
    if (!checked.ok) {
      setState({ kind: "invalid", field: checked.field, message: checked.message });
      focusField(checked.field);
      return;
    }
    setState({ kind: "submitting" });
    const outcome = await attempt.submit(checked.inquiry, window.location.pathname);
    if (outcome.kind === "received") setDraft(blankInquiryDraft());
    if (outcome.kind === "invalid" && outcome.field) focusField(outcome.field);
    setState(outcome);
  }
  const mailSubject = `[${t(BRAND.name)}] ${t(draft.interest || "무료 검토팩 요청")}`;
  const mailFields = [
    [t("기관명"), draft.academy],
    [t("연락처 또는 이메일"), draft.contact],
    [t("관심 유형"), t(draft.interest)],
  ];
  const mailLines = mailFields.map(([label, value]) => `${label}: ${value}`);
  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(mailLines.join("\n"));
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
  }
  if (state.kind === "received") {
    return (
      <div
        className="apply-form form-success"
        role="status"
        tabIndex={-1}
        ref={(node) => node?.focus()}
      >
        <div className="form-success-icon" aria-hidden="true">
          <CheckCircle size={42} weight="fill" />
        </div>
        <h3>{t("요청이 접수되었습니다")}</h3>
        <p>
          {t("접수번호")}: <code>{state.id}</code>
        </p>
        <p>{t("영업일 기준 1~2일 내 입력하신 연락처로 답변드립니다.")}</p>
        <p className="form-success-contact">
          {t("추가 문의:")} <a href={emailHref}>{BRAND.email}</a>
        </p>
        <button type="button" className="button button-light" onClick={startNew}>
          {t("다른 요청 보내기")}
        </button>
      </div>
    );
  }
  return (
    <>
      <noscript>
        <style>{"form[data-inquiry-js] { display: none; }"}</style>
        <section className="apply-form">
          <h3>{t("무료 검토팩 요청")}</h3>
          <p>
            {t(
              "자바스크립트가 꺼져 있어 온라인 접수를 사용할 수 없습니다. 기관명과 회신받을 연락처를 이메일로 보내 주세요.",
            )}
          </p>
          <a className="button button-dark" href={emailHref}>
            {BRAND.email}
          </a>
        </section>
      </noscript>
      <form
        id="request"
        data-inquiry-js="true"
        ref={formRef}
        method="post"
        action="/api/inquiry"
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
          {t("기관명")}{" "}
          <span className="field-required" aria-label={t("필수")}>
            *
          </span>
          <input
            id="af-academy"
            name="academy"
            type="text"
            placeholder={t("학원 또는 공부방 이름")}
            value={draft.academy}
            onChange={(e) => update("academy", e.target.value)}
            autoComplete="organization"
            required
            aria-invalid={errorField === "academy"}
            aria-describedby={errorField === "academy" ? "apply-form-error" : undefined}
            disabled={pending}
          />
        </label>
        <label htmlFor="af-contact">
          {t("연락처 또는 이메일")}{" "}
          <span className="field-required" aria-label={t("필수")}>
            *
          </span>
          <input
            id="af-contact"
            name="contact"
            type="text"
            placeholder={t("휴대전화 또는 이메일 주소")}
            value={draft.contact}
            onChange={(e) => update("contact", e.target.value)}
            autoComplete="on"
            required
            aria-invalid={errorField === "contact"}
            aria-describedby={errorField === "contact" ? "apply-form-error" : undefined}
            disabled={pending}
          />
        </label>
        <label htmlFor="af-interest">
          {t("관심 유형")}{" "}
          <span className="field-required" aria-label={t("필수")}>
            *
          </span>
          <select
            id="af-interest"
            name="interest"
            value={draft.interest}
            onChange={(e) => update("interest", e.target.value)}
            required
            aria-invalid={errorField === "interest"}
            aria-describedby={errorField === "interest" ? "apply-form-error" : undefined}
            disabled={pending}
          >
            <option value="" disabled>
              {t("선택해주세요")}
            </option>
            {inquiryInterests.map((interest) => (
              <option key={interest} value={interest}>
                {t(interest)}
              </option>
            ))}
          </select>
        </label>
        <label className="consent" htmlFor="af-consent">
          <input
            type="checkbox"
            id="af-consent"
            name="consent"
            checked={draft.consent}
            onChange={(e) => update("consent", e.target.checked)}
            required
            aria-invalid={errorField === "consent"}
            aria-describedby={errorField === "consent" ? "apply-form-error" : undefined}
            disabled={pending}
          />
          <span>
            {t(
              "검토팩 발송 및 파일럿 준비 안내를 위한 개인정보(기관명·연락처) 수집·이용에 동의합니다.",
            )}{" "}
            <Link href="/privacy">{t("개인정보 처리 안내")}</Link>
          </span>
        </label>
        {recovering && (
          <div className="form-fallback">
            <p id="apply-form-error" className="form-error" role="alert">
              {t(
                state.kind === "invalid"
                  ? state.message
                  : state.kind === "conflict"
                    ? "같은 요청 번호에 다른 내용이 입력되었습니다."
                    : "접수 여부를 확인하지 못했습니다.",
              )}
            </p>
            <p>
              {t(
                state.kind === "conflict"
                  ? "처음 보낸 내용으로 다시 시도하거나, 별도 문의라면 새 양식을 열어 주세요."
                  : state.kind === "invalid"
                    ? "입력 내용을 확인한 뒤 다시 시도하거나 이메일로 직접 문의할 수 있습니다."
                    : "이미 저장되었을 수 있습니다. 입력 내용을 그대로 두고 다시 시도하면 같은 접수번호를 확인할 수 있습니다.",
              )}
            </p>
            <p>{t("메일 앱에서 보내기를 눌러야 이메일이 전송됩니다.")}</p>
            <div className="form-fallback-actions">
              <a className="button button-light" href={requestMailto(mailSubject, mailLines)}>
                {t("메일 앱 열기")}
              </a>
              <button type="button" className="button button-light" onClick={copyDraft}>
                {t("내용 복사하기")}
              </button>
              {state.kind === "conflict" && (
                <button type="button" className="button button-light" onClick={startNew}>
                  {t("새 양식 열기")}
                </button>
              )}
            </div>
            <span role="status">
              {copyState === "copied"
                ? t("내용을 복사했습니다")
                : copyState === "manual"
                  ? t("자동 복사를 사용할 수 없습니다. 입력란에서 직접 복사해 주세요.")
                  : null}
            </span>
            {copyState === "manual" && (
              <dl className="form-fallback-summary">
                {mailFields.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        )}
        <button className="button button-dark" type="submit" disabled={pending} aria-busy={pending}>
          {pending ? (
            <>
              <span className="btn-spinner" aria-hidden="true" />
              {t("전송 중...")}
            </>
          ) : (
            <>
              {t(recovering ? "다시 시도하기" : "무료 검토팩 요청")}
              <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
            </>
          )}
        </button>
        <small>
          {t("영업일 1~2일 내 답변 · 직접 문의:")} <a href={emailHref}>{BRAND.email}</a>
        </small>
      </form>
    </>
  );
}
