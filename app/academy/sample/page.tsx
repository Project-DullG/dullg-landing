import { SampleZoom } from "@/components/sample-zoom";
import { useText } from "@/lib/i18n/use-text";
import { SourceLanguageNote } from "@/components/i18n/source-language-note";
import { localizeMetadata } from "@/lib/i18n/server";
import Image from "next/image";
import { ArrowButton, PageFrame } from "@/components/site";
import { SectionHead } from "@/components/section-head";
import { episodeTitle } from "@/lib/education";
import { pageMetadata } from "@/lib/metadata";
export async function generateMetadata() {
  return localizeMetadata(pageMetadata("/academy/sample", { title: "수업 자료 미리보기" }));
}
export default function SamplePage() {
  const t = useText();
  return (
    <PageFrame>
      <section className="inner-hero shell">
        <SectionHead
          as="h1"
          kicker={
            <>
              {t("수업용 시제품 \u00B7")}
              {t(episodeTitle)}
            </>
          }
          title={t(
            <>
              {t("단서 카드와 인물 시트를")}
              <br />
              <em>{t("실제 인쇄본으로 확인하세요")}</em>
            </>,
          )}
          lead="리메이크한 인물 시트, 영어 단서 카드와 8쪽 룰북을 살펴보세요. 학생별 비밀과 사건의 정답은 이 페이지에 공개하지 않습니다."
        />
      </section>

      <div className="shell">
        <SourceLanguageNote />
      </div>
      <section className="sample-grid shell">
        <article className="sample-card sample-clue">
          <Image
            src="/assets/academy-remake/card-back.webp"
            alt={t("윤지원 소지품 카드 뒷면")}
            width={408}
            height={650}
            sizes="(max-width: 760px) 100vw, 33vw"
          />
          <div>
            <span className="sample-label">{t("소지품 카드 · 뒷면")}</span>
            <h2>
              {t("학생이 처음 받는")}
              <br />
              <em>{t("단서 카드")}</em>
            </h2>
          </div>
        </article>
        <article className="sample-card sample-workbook">
          <Image
            src="/assets/academy-remake/card-front.webp"
            alt={t("영어책 사이에서 발견된 쪽지 · 영어 단서")}
            width={408}
            height={650}
            sizes="(max-width: 760px) 100vw, 33vw"
          />
          <div>
            <span className="sample-label">{t("단서 카드 · 앞면")}</span>
            <h2>
              {t("읽고 비교하는")}
              <br />
              <em>{t("실제 단서")}</em>
            </h2>
          </div>
        </article>
        <article className="sample-card sample-report">
          <Image
            src="/assets/academy-remake/jiwon-cover.webp"
            alt={t("윤지원 인물 시트 표지")}
            width={714}
            height={1011}
            sizes="(max-width: 760px) 100vw, 33vw"
          />
          <div>
            <span className="sample-label">{t("인물 시트 · 8쪽")}</span>
            <h2>
              {t("각자 맡아서 읽는")}
              <br />
              <em>{t("인물 시트")}</em>
            </h2>
          </div>
        </article>
      </section>

      <section className="sample-gallery shell">
        <div>
          <SectionHead
            kicker="실제 제작 자료"
            title={t(
              <>
                {t("수업에서 사용하는")}
                <br />
                <span>{t("사건 자료와 규칙서")}</span>
              </>,
            )}
            lead="최신 인쇄 PDF에서 추출한 실제 페이지입니다. 인물 시트는 각 8쪽, 룰북은 표지 포함 8쪽입니다."
          />
          <p>{t("첫 라운드에는 선 플레이어가 카드 한 장을 공개하고 두 명을 지목합니다. 두 사람도 한 장씩 공개한 뒤 모두 5분간 토론합니다. 다음 라운드에는 지목받아 공개한 카드 한 장당 한 번씩 지목할 수 있습니다.")}</p>
        </div>
        <div className="gallery-images">
          <figure>
            <SampleZoom src="/assets/academy-remake/intro.webp" label={t("규칙서 \u00B7 사건 도입")}>
              <Image
                src="/assets/academy-remake/intro.webp"
                alt={t(`${episodeTitle} 규칙서의 사건 도입 페이지`)}
                width={944}
                height={1330}
                sizes="(max-width: 760px) 100vw, 25vw"
              />
            </SampleZoom>
            <figcaption>{t("규칙서 \u00B7 사건 도입")}</figcaption>
          </figure>
          <figure>
            <SampleZoom src="/assets/academy-remake/jiwon-cover.webp" label={t("인물 시트 · 표지")}>
              <Image
                src="/assets/academy-remake/jiwon-cover.webp"
                alt={t("윤지원 인물 시트 표지")}
                width={944}
                height={1330}
                sizes="(max-width: 760px) 100vw, 25vw"
              />
            </SampleZoom>
            <figcaption>{t("인물 시트 · 표지")}</figcaption>
          </figure>
          <figure>
            <SampleZoom src="/assets/academy-remake/rules.webp" label={t("규칙서 \u00B7 진행 흐름")}>
              <Image
                src="/assets/academy-remake/rules.webp"
                alt={t("첫 라운드와 다음 라운드의 지목 규칙")}
                width={944}
                height={1330}
                sizes="(max-width: 760px) 100vw, 25vw"
              />
            </SampleZoom>
            <figcaption>{t("규칙서 \u00B7 진행 흐름")}</figcaption>
          </figure>
          <figure>
            <SampleZoom src="/assets/academy-remake/map-page.webp" label={t("규칙서 \u00B7 3층 평면도")}>
              <Image
                src="/assets/academy-remake/map-page.webp"
                alt={t("학원 3층 평면도와 범례")}
                width={944}
                height={1330}
                sizes="(max-width: 760px) 100vw, 25vw"
              />
            </SampleZoom>
            <figcaption>{t("규칙서 \u00B7 3층 평면도")}</figcaption>
          </figure>
        </div>
      </section>

      <section className="sample-bottom shell">
        <div>
          <SectionHead
            kicker="무료 검토팩 구성"
            title={t(
              <>
                {t("검토팩에 들어 있는")}
                <br />
                <span>{t("자료 다섯 가지")}</span>
              </>,
            )}
          />
        </div>
        <ul>
          <li>{t("원장 검토팩 1p")}</li>
          <li>{t("4차시 커리큘럼")}</li>
          <li>{t("1회차 학생용 단서 카드")}</li>
          <li>{t("교사용 진행안 샘플")}</li>
          <li>{t("수업 운영 체크리스트")}</li>
        </ul>
        <ArrowButton>{t("무료 검토팩 요청")}</ArrowButton>
      </section>
    </PageFrame>
  );
}
