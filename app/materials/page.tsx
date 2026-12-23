import { useText } from "@/lib/i18n/use-text";
import { localizeMetadata } from "@/lib/i18n/server";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Link from "@/components/i18n/link";
import { PageFrame } from "@/components/site";
import { PageIntro } from "@/components/page-intro";
import { courseMaterials } from "@/lib/education";
import { pageMetadata } from "@/lib/metadata";
import { BRAND, emailHref } from "@/lib/site-config";
export async function generateMetadata() {
  return localizeMetadata(pageMetadata("/materials"));
}
export default function MaterialsPage() {
  const t = useText();
  return (
    <PageFrame>
      <div className="materials-page">
        <PageIntro
          title={t("수강생 자료실")}
          description="트위즈덤이 진행한 학교·지역 특강과 실습 수업의 발표자료, 강의노트를 모았습니다."
        >
          <Link href="/certificates">{t("교육 참여 수료증 발급 →")}</Link>
        </PageIntro>

        <section className="course-archive shell" aria-label={t("교육 과정별 자료")}>
          <p className="course-archive-note">
            {t("수업에 참여하신 분을 위한 자료입니다. 과정 이름을 누르면 자료가 열립니다.")}
          </p>
          {t(
            courseMaterials.map((course, index) => {
              const content = (
                <>
                  <i className="course-index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </i>
                  <span>
                    <span className="course-heading">
                      <strong>{t(course.title)}</strong>
                      <small>{t(course.kind)}</small>
                    </span>
                    <small>{t(course.meta)}</small>
                    <small>{t(course.description)}</small>
                  </span>
                  <b>
                    {t("자료 보기")}
                    <i aria-hidden="true">→</i>
                  </b>
                </>
              );
              return course.href.startsWith("/") ? (
                <Link className="course-row" href={course.href} key={course.title}>
                  {t(content)}
                </Link>
              ) : (
                <a className="course-row" href={course.href} key={course.title}>
                  {t(content)}
                </a>
              );
            }),
          )}
        </section>

        <section className="materials-help shell" aria-labelledby="materials-help-title">
          <div>
            <h2 id="materials-help-title">{t("찾는 자료가 없다면")}</h2>
            <p>
              {t("참여하신 수업명과 날짜를 이메일로 보내 주시면 필요한 자료를 다시 안내해 드립니다.")}
            </p>
            <a href={emailHref}>{t(BRAND.email)}</a>
          </div>
          <div>
            <h2>{t("새로운 수업이나 학습을 찾으신다면")}</h2>
            <p>{t("학원·학교용 영어 수업팩과 혼자 연습하는 무료 영어 학습이 있습니다.")}</p>
            <span className="materials-help-links">
              <Link href="/academy">
                {t("영어 수업팩 보기")}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/english">
                {t("무료 영어 학습")}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </span>
          </div>
        </section>
      </div>
    </PageFrame>
  );
}