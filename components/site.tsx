import Image from "next/image";
import { useText } from "@/lib/i18n/use-text";
import { BrandLogo } from "@/components/brand-mark";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import Link from "@/components/i18n/link";
import type { ReactNode } from "react";
import { contact, footerLearning, footerStudio, home } from "@/lib/navigation";
import { BRAND, INSTAGRAM, emailHref } from "@/lib/site-config";
import { Header } from "./header";
export { Header };
export function Footer() {
  const t = useText();
  return (
    <footer className="site-footer">
      <div className="site-footer-night" aria-hidden="true">
        <Image
          src="/assets/site-art/footer-night.webp"
          alt=""
          width={2000}
          height={667}
          sizes="100vw"
        />
      </div>
      <div className="shell site-footer-grid">
        <div className="site-footer-brand">
          <Link className="brand" href={home.href} aria-label={t(`${BRAND.name} 홈`)}>
            <BrandLogo width={208} />
          </Link>
          <p>
            {t("함께 푸는 추리 게임과")}
            <br />
            {t("단서로 토론하는 영어 수업을 만듭니다.")}
          </p>
        </div>

        <div className="site-footer-links">
          <strong>{t("추리 게임과 스튜디오")}</strong>
          {footerStudio.map((item) => (
            <Link href={item.href} key={item.href}>
              {t(item.label)}
            </Link>
          ))}
        </div>

        <div className="site-footer-links">
          <strong>{t("수업과 영어 학습")}</strong>
          {footerLearning.map((item) => (
            <Link href={item.href} key={item.href}>
              {t(item.label)}
            </Link>
          ))}
        </div>

        <div className="site-footer-contact">
          <strong>{t("문의")}</strong>
          <a href={emailHref}>{t(BRAND.email)}</a>
          <p>{t(BRAND.responseTime)}</p>
          <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
            {t("인스타그램 @twisdom_official ↗")}
          </a>
          <Link className="site-footer-sample" href={contact.href}>
            {t("프로젝트·교육 문의 →")}
          </Link>
        </div>
      </div>

      <div className="shell site-footer-bottom">
        <p>
          © 2026 {t(BRAND.fullName)} · {t("사업자등록번호")} {BRAND.businessNumber}
        </p>
        <span>
          <Link href="/sitemap">{t("전체 페이지")}</Link>
          <Link href="/privacy">{t("개인정보 처리 안내")}</Link>
        </span>
      </div>
    </footer>
  );
}
export function PageFrame({ children }: { children: ReactNode }) {
  const t = useText();
  return (
    <>
      <Header />
      <main id="main-content">{t(children)}</main>
      <Footer />
    </>
  );
}
export function Kicker({ children }: { children: ReactNode }) {
  const t = useText();
  return <p className="section-kicker">{t(children)}</p>;
}
export function ArrowButton({
  children,
  light = false,
  href = "/academy/pilot#request",
}: {
  children: ReactNode;
  light?: boolean;
  href?: string;
}) {
  const t = useText();
  return (
    <Link className={`button ${light ? "button-light" : "button-dark"}`} href={href}>
      {t(children)}
      <ArrowUpRight size={18} weight="bold" aria-hidden="true" />
    </Link>
  );
}
