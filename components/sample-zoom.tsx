"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import { useText } from "@/lib/i18n/use-text";

export function SampleZoom({ src, label, children }: { src: string; label: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const t = useText();
  return (
    <>
      <a href={src} ref={trigger} aria-label={`${label} ${t("크게 보기")}`} aria-haspopup="dialog"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || !dialog.current) return;
          event.preventDefault();
          dialog.current.showModal();
          dialog.current.scrollTo(0, 0);
        }}>
        {children}
        <span>{t("크게 보기")}</span>
      </a>
      <dialog ref={dialog} className="sample-zoom" aria-label={label} onClose={() => trigger.current?.focus()}>
        <button type="button" onClick={() => dialog.current?.close()}>{t("닫기")}</button>
        <Image src={src} alt={label} width={944} height={1330} unoptimized />
      </dialog>
    </>
  );
}
