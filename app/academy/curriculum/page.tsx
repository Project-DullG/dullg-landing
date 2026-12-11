import { useText } from "@/lib/i18n/use-text";
import { localizeMetadata } from "@/lib/i18n/server";
import { ArrowButton, PageFrame } from "@/components/site";
import { SectionHead } from "@/components/section-head";
import { curriculum } from "@/lib/education";
import { LessonSheet } from "@/components/academy-appeal";
import { pageMetadata } from "@/lib/metadata";
export async function generateMetadata() {
  return localizeMetadata(pageMetadata("/academy/curriculum"));
}
export default function CurriculumPage() {
  const t = useText();
  return (
    <PageFrame>
      <section className="inner-hero shell">
        <SectionHead
          as="h1"
          kicker="하나의 사건, 네 번의 수업"
          title={t(
            <>
              {t("사건을 읽고 토론해")}
              <br />
              <em>{t("근거를 적는 네 번의 수업")}</em>
            </>,
          )}
          lead="어휘와 배경을 익히고, 게임 직전까지 이야기를 읽고, 게임으로 추리한 뒤, 진상을 확인해 영어로 보고합니다. 학생은 차시마다 워크북에 기록을 남깁니다."
        />
      </section>

      <section className="curriculum-detail shell">
        {t(
          curriculum.map((item, index) => (
            <article key={item.session} className="detail-row">
              <div className="detail-index">
                {t(item.session)}
                <span>0{t(index + 1)} / 04</span>
              </div>
              <div>
                <h2>{t(item.title)}</h2>
                <p>{t(item.body)}</p>
                <div className="output-pill">
                  {t("학생 결과물&nbsp; \u00B7 &nbsp;")}
                  {t(item.output)}
                </div>
              </div>
              <div className="detail-sheet">
                <LessonSheet lesson={(index + 1) as 1 | 2 | 3 | 4} />
              </div>
            </article>
          )),
        )}
      </section>

      <section className="note-section shell">
        <SectionHead
          kicker="실제 운영을 위한 구성"
          title={t(
            <>
              {t("교사는 카드 공개 순서를 안내하고")}
              <br />
              <span>{t("학생은 단서와 판단을 적습니다")}</span>
            </>,
          )}
          lead="조별 자리 배치, 출력물, 필기구만 있으면 시작할 수 있도록 교사용 진행안과 체크리스트를 함께 제공합니다."
        />
        <ArrowButton>{t("무료 검토팩 요청")}</ArrowButton>
      </section>
    </PageFrame>
  );
}
