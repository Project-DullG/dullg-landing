import { useLocale } from "next-intl";
import Link from "@/components/i18n/link";
import { PageFrame } from "@/components/site";
import { localizeMetadata } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/metadata";
import styles from "../modoo-startup/page.module.css";

export async function generateMetadata() {
  return localizeMetadata(pageMetadata("/materials/ai-office"));
}

const practiceHref = "/practice/ai-office";

const faq: [string, string, string, string][] = [
  ["15분이 지나면 끝나나요?", "15분은 권장 시간입니다. 속도보다 원문에서 판단 근거를 찾는 데 집중하세요.", "Does it stop after 15 minutes?", "No. Fifteen minutes is a guide. Focus on finding the evidence in each document rather than on speed."],
  ["회사 서류를 준비해야 하나요?", "아니요. 제공된 가상 자료만 쓰세요. 실제 거래처 서류나 개인정보는 넣지 마세요.", "Do I need my own company documents?", "No. Use only the fictional documents provided. Do not add real supplier files or personal information."],
  ["기본 실습에서 AI가 직접 서류를 읽나요?", "아니요. 기본 실습은 정해진 양식의 PDF 문자와 규칙을 사용합니다. AI 호출이나 이미지 문자 인식은 하지 않습니다. 가상 자료로 만든 AI 추출표가 있다면 결과 화면에서 원문과 대조할 수 있습니다.", "Does AI read the documents in the basic practice?", "No. The basic practice uses the text of fixed-format PDFs and simple rules. It makes no AI calls and no image text recognition. You can compare a sample AI extraction table with the originals on the result screen."],
  ["안내가 업체에 실제로 발송되나요?", "아니요. 내 기기에서 초안만 확인합니다. 외부로 보내지 않습니다.", "Are messages actually sent to suppliers?", "No. You only review drafts on your own device. Nothing is sent."],
  ["결과는 어떻게 남기나요?", "결과 화면에서 엑셀 파일을 내려받으세요. 다른 자료를 선택하거나 화면을 닫기 전에 저장하세요. 이 실습은 학습과 피드백을 위한 활동입니다.", "How do I keep my results?", "Download the Excel file from the result screen before choosing other documents or closing the page. This practice is for learning and feedback."],
];

export default function AiOfficeMaterial() {
  const en = useLocale() === "en";
  return <PageFrame><article className={styles.page}>
    <Link href="/materials">{en ? "← Resource library" : "← 수강생 자료실"}</Link>
    <header>
      <p className={styles.note}>{en ? "AI work automation in practice · Document intake · Online practice" : "AI 업무자동화 실무 · 서류 접수 편 · 온라인 실습"}</p>
      <h1>{en ? "Would you ask a supplier to resend documents they already sent?" : "서류를 보낸 업체에 또 보내 달라고 하시겠어요?"}</h1>
      <p>{en ? "One supplier sent a document without a date. Another sent nothing. The two need different messages. Read six fictional documents and decide whom to ask, and what." : "날짜를 빼고 보낸 곳과 서류를 보내지 않은 곳. 두 업체에 보낼 안내는 달라야 합니다. 가상 서류 6건을 읽고, 누구에게 무엇을 물어볼지 정해 보세요."}</p>
      <p><strong>{en ? "About 15 minutes · Chrome or Edge on a computer recommended · Nothing is sent" : "약 15분 · PC용 Chrome 또는 Edge 권장 · 실제 발송 없음"}</strong></p>
      <div className={styles.downloads}><a href={practiceHref}>{en ? "Start the practice with six documents →" : "서류 6건으로 실습 시작하기 →"}</a></div>
    </header>
    <section>
      <h2>{en ? "What you will check" : "실습이 끝나면 무엇을 확인할 수 있나요?"}</h2>
      <p>{en ? "When a file name and the document disagree on the date, which did you trust? Did you separate documents that arrived from those still missing? After processing the same files twice, check that the register and the messages did not grow." : "파일명과 본문의 날짜가 다를 때 어느 쪽을 근거로 삼았는지, 이미 온 서류와 아직 오지 않은 서류를 구분했는지 확인합니다. 같은 자료를 두 번 처리한 뒤에는 대장과 안내가 늘지 않았는지도 비교해 보세요."}</p>
    </section>
    <section>
      <h2>{en ? "How it works" : "이렇게 연습합니다"}</h2>
      <ol className={styles.checklist}>
        <li><strong>{en ? "Read the originals" : "원문 읽기"}</strong> · {en ? "Look at the PDFs and the expected-submission list, then make five decisions. Your first answer and any changed answer are kept separately." : "PDF와 제출 예정 목록을 보고 다섯 가지 판단을 합니다. 처음 고른 답과 다시 고른 답은 구분해 남습니다."}</li>
        <li><strong>{en ? "Review the messages" : "안내 확인하기"}</strong> · {en ? "Check the intake register and draft messages. If only the date is missing, ask for the date instead of demanding a resubmission." : "접수 대장과 안내 초안을 살펴봅니다. 날짜가 빠진 서류라면 재제출을 독촉하는 대신 필요한 날짜를 물어봅니다."}</li>
        <li><strong>{en ? "Run again and save" : "다시 돌리고 저장하기"}</strong> · {en ? "Confirm the result is the same, then save it as an Excel file. You can practise again with a new set of seven documents." : "결과가 같은지 비교한 뒤 엑셀 파일로 저장합니다. 새 자료 7건으로 한 번 더 연습할 수도 있습니다."}</li>
      </ol>
    </section>
    <section>
      <h2>{en ? "Who it is for" : "이런 분께 권합니다"}</h2>
      <p>{en ? "People who copy supplier documents into spreadsheets, follow up on missing paperwork, or need to hand intake work over to a colleague." : "협력사 서류를 모아 엑셀에 옮기는 분, 누락된 자료를 확인해 연락하는 분, 동료에게 접수 업무를 넘겨야 하는 분께 권합니다."}</p>
    </section>
    <section>
      <h2>{en ? "Schedule" : "실습 일정"}</h2>
      <p>{en ? "The online practice is available now from the link above. Guided classes will be announced here once dates are set." : "온라인 실습은 위 링크에서 바로 시작할 수 있습니다. 별도 진행 수업은 일정이 정해지면 이곳에 안내합니다."}</p>
    </section>
    <section>
      <h2>{en ? "Frequently asked questions" : "자주 묻는 질문"}</h2>
      {faq.map(([q, a, qe, ae]) => <details key={q}><summary>{en ? qe : q}</summary><p>{en ? ae : a}</p></details>)}
    </section>
    <p className={styles.note}>{en ? "All documents, companies and names in this practice are fictional." : "이 실습의 서류·업체·이름은 모두 교육용 가상 자료입니다."}</p>
  </article></PageFrame>;
}
