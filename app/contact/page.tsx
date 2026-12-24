import Image from "next/image";
import { useText } from "@/lib/i18n/use-text";
import { localizeMetadata } from "@/lib/i18n/server";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Link from "@/components/i18n/link";
import { Kicker, PageFrame } from "@/components/site";
import { pageMetadata } from "@/lib/metadata";
import { BRAND, INSTAGRAM, emailHref } from "@/lib/site-config";
import { PageIntro } from "@/components/page-intro";
import { ContactActions } from "@/components/contact-actions";
export async function generateMetadata() {
  return localizeMetadata(
    pageMetadata("/contact", {
      description: "트위즈덤에 궁금한 것이 있으면 편하게 연락주세요. 영업일 1~2일 내 답변합니다.",
    }),
  );
}
const fields = [
  ["문의 유형", "특강·워크숍 / 맞춤 게임 제작 / 전시 협업 중 선택"],
  ["이름 또는 기관명", "답변받을 분의 이름과 소속"],
  ["희망 일정", "정해지지 않았다면 생략해도 됩니다"],
  [
    "문의 내용",
    "특강은 대상·인원·주제를, 제작 의뢰는 필요한 결과물을 적어 주세요. 아직 정하지 않은 항목은 생략해도 됩니다.",
  ],
] as const;
export default function ContactPage() {
  const t = useText();
  return (
    <PageFrame>
      <PageIntro
        title={t("프로젝트·교육 문의")}
        description="학교 특강, 전시 협업, 추리 게임 제작 문의는 이메일로 받습니다. 아래 버튼을 누르면 작성 항목이 담긴 메일 창이 열립니다."
      />

      <section className="contact-main shell">
        <div className="contact-email-block">
          <Kicker>{t("공식 이메일")}</Kicker>
          <a className="contact-email-link" href={emailHref}>
            {t(BRAND.email)}
          </a>
          <p className="contact-response">{t(BRAND.responseTime)}</p>
          <ContactActions />
          <div className="contact-social">
            <Kicker>{t("인스타그램")}</Kicker>
            <p>{t("트위즈덤의 공식 인스타그램 계정입니다.")}</p>
            <a className="text-link" href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">
              {t("@twisdom_official 바로가기 ↗")}
            </a>
          </div>
          <Image
            className="contact-art"
            src="/assets/site-art/contact-letter-clean.webp"
            alt=""
            width={768}
            height={681}
            sizes="230px"
          />
        </div>

        <div className="contact-what-to-include">
          <div className="contact-letter">
            <h2>{t("메일에 아래 항목을 적어 보내 주세요")}</h2>
            <dl className="contact-letter-head">
              <div>
                <dt>{t("받는 메일")}</dt>
                <dd>{t(BRAND.email)}</dd>
              </div>
              <div>
                <dt>{t("제목")}</dt>
                <dd>{t("[교육 문의] 기관명 · 희망 시기")}</dd>
              </div>
            </dl>
            <ul className="contact-items">
              {fields.map(([label, hint]) => (
                <li key={label}>
                  <b>{t(label)}</b>
                  <span>{t(hint)}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="contact-pack">
            {t("학원용 영어 수업팩을 찾으신다면")}
            <Link href="/academy/pilot#request">
              {t("무료 검토팩 요청")}
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </section>
    </PageFrame>
  );
}
