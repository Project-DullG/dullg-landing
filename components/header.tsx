"use client";
import { useText } from "@/lib/i18n/use-text";
import { BrandLogo } from "@/components/brand-mark";
import { ArrowUpRight, CaretDown, List, X } from "@phosphor-icons/react";
import Link from "@/components/i18n/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  currentNavigation,
  desktopNavigation,
  home,
  mobileNavigation,
  primaryNavigation,
  reviewPack,
  secondaryNavigation,
  studyLogin,
} from "@/lib/navigation";
import { BRAND } from "@/lib/site-config";
import { LanguageSwitch } from "./i18n/language-switch";

export function Header() {
  const t = useText();
  const pathname = usePathname();
  const desktopCurrent = currentNavigation(pathname, desktopNavigation);
  const mobileCurrent = currentNavigation(pathname, mobileNavigation);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menuPanel = useRef<HTMLDivElement>(null);
  // 경로가 바뀌면 메뉴를 닫는다. (렌더 중 상태 보정 — effect 없이 처리)
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setExpanded(null);
    setIsOpen(false);
  }
  function dismissMenu() {
    setIsOpen(false);
    menuButton.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!isOpen) return;
    const panel = menuPanel.current;
    const button = menuButton.current;
    if (!panel || !button) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.scrollTop = 0;
    button.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dismissMenu();
      }
      if (e.key === "Tab") {
        const last = panel.querySelector<HTMLAnchorElement>("a:last-child");
        if (e.shiftKey && document.activeElement === button) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          button.focus();
        }
      }
    };
    const onOutside = (e: Event) => {
      if (!(e.target instanceof Node) || panel.contains(e.target) || button.contains(e.target))
        return;
      if (e.type === "click" && document.activeElement === document.body) dismissMenu();
      else setIsOpen(false);
    };
    const compact = window.matchMedia("(max-width: 1200px)");
    const closeOnDesktop = () => {
      if (!compact.matches) setIsOpen(false);
    };
    compact.addEventListener("change", closeOnDesktop);
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onOutside, true);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onOutside, true);
      document.removeEventListener("focusin", onOutside);
      compact.removeEventListener("change", closeOnDesktop);
    };
  }, [isOpen]);

  return (
    <header className="site-header">
      <nav aria-label={t("주요 메뉴")}>
        <div className="nav shell">
          <Link
            className="brand"
            href={home.href}
            aria-label={t(`${BRAND.name} 홈`)}
            aria-current={!isOpen && desktopCurrent === home.href ? "page" : undefined}
          >
            <BrandLogo width={176} />
          </Link>

          <div className="nav-links">
            {primaryNavigation
              .filter((link) => link !== home)
              .map((link) => {
                const items = secondaryNavigation[link.href];
                const open = expanded === link.href;
                const id = `nav-${link.href.slice(1)}`;
                return (
                  <div className="nav-group" key={link.href}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(null);
                    }}
                    onKeyDown={(event) => {
                      if (open && event.key === "Escape") {
                        setExpanded(null);
                        event.currentTarget.querySelector("button")?.focus();
                      }
                    }}
                  >
                    <Link href={link.href} aria-current={!isOpen && desktopCurrent === link.href ? "page" : undefined}>
                      {t(link.label)}
                    </Link>
                    {items && (
                      <>
                        <button type="button" aria-label={`${t(link.label)} ${t("하위 메뉴")}`}
                          aria-expanded={open} aria-controls={id}
                          onClick={() => setExpanded(open ? null : link.href)}>
                          <CaretDown size={14} aria-hidden="true" />
                        </button>
                        <div className="nav-submenu" id={id} hidden={!open}>
                          {items.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              aria-current={pathname.replace(/^\/en(?=\/|$)/, "") === item.href ? "page" : undefined}
                              onClick={() => setExpanded(null)}
                            >
                              {t(item.label)}
                            </Link>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
          </div>

          <div className="nav-actions">
            <Link className="nav-cta" href={reviewPack.href}>
              {t(reviewPack.label)}
              <ArrowUpRight size={17} weight="bold" aria-hidden="true" />
            </Link>
          </div>

          <LanguageSwitch />
          <button
            ref={menuButton}
            className="nav-menu-button"
            type="button"
            aria-label={t(isOpen ? "메뉴 닫기" : "메뉴 열기")}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsOpen((value) => !value)}
          >
            {isOpen ? <X size={24} aria-hidden="true" /> : <List size={24} aria-hidden="true" />}
          </button>
        </div>

        {isOpen && <div className="mobile-navigation-backdrop" aria-hidden="true" />}
        <div
          ref={menuPanel}
          className={`mobile-navigation ${isOpen ? "is-open" : ""}`}
          id="mobile-navigation"
          aria-hidden={!isOpen}
          inert={!isOpen}
        >
          <div className="shell">
            {mobileNavigation.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={
                  link === reviewPack
                    ? "mobile-navigation-cta"
                    : link === studyLogin
                      ? "mobile-navigation-login"
                      : undefined
                }
                aria-current={isOpen && mobileCurrent === link.href ? "page" : undefined}
                onClick={dismissMenu}
              >
                {t(link.label)}
                {link === reviewPack && <ArrowUpRight size={18} weight="bold" aria-hidden="true" />}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}
