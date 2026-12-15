import { useLocale } from "next-intl";
import Link from "@/components/i18n/link";
import { PageFrame } from "@/components/site";
import { localizeMetadata } from "@/lib/i18n/server";
import { pageMetadata } from "@/lib/metadata";
import { BRAND, emailHref } from "@/lib/site-config";
import styles from "../modoo-startup/page.module.css";

export async function generateMetadata() {
  return localizeMetadata(pageMetadata("/materials/ai-office"));
}

const practiceHref = "/practice/ai-office";

const faq: [string, string, string, string][] = [
  ["15분이 지나면 끝나나요?", "15분은 권장 시간입니다. 속도보다 원문에서 판단 근거를 찾는 데 집중하세요.", "Does it stop after 15 minutes?", "No. Fifteen minutes is a guide. Focus on finding the evidence in each document rather than on speed."],
  ["회사 서류를 준비해야 하나요?", "아니요. 제공된 가상 자료만 쓰세요. 실제 거래처 서류나 개인정보는 넣지 마세요.", "Do I need my own company documents?", "No. Use only the fictional documents provided. Do not add real supplier files or personal information."],
  ["기본 실습에서 AI가 직접 서류를 읽나요?", "아니요. 기본 실습은 정해진 양식의 PDF 문자와 규칙을 사용합니다. AI 호출이나 이미지 문자 인식은 하지 않습니다. 가상 자료로 만든 AI 추출표가 있다면 결과 화면에서 원문과 대조할 수 있습니다.", "Does AI read the documents in the basic practice?", "No. The basic practice uses the text of fixed-format PDFs and simple rules. It uses neither AI nor optical character recognition. You can compare a sample AI extraction table with the originals on the result screen."],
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
      <p>{en ? "On Twisdom’s practice platform, you can try logging supplier documents, checking for missing items and preparing to hand the work over to a colleague." : "트위즈덤 실무 플랫폼에서는 협력사 서류를 대장에 옮기고, 빠진 내용을 확인하고, 동료에게 일을 넘기는 과정을 연습합니다."}</p>
      <p><strong>{en ? "About 15 minutes · Chrome or Edge on a computer recommended · Nothing is sent" : "약 15분 · PC용 Chrome 또는 Edge 권장 · 실제 발송 없음"}</strong></p>
      <p>{en ? "Six fictional PDFs are processed using fixed rules. The basic practice does not call AI or send anything." : "가상 PDF 6건을 정해진 규칙으로 처리합니다. 기본 실습은 AI를 호출하지 않으며 실제 발송도 없습니다."}</p>
      <div className={styles.practiceLinks}>
        <a href={practiceHref}>{en ? "Start with six documents (in Korean) →" : "서류 6건으로 실습 시작하기 →"}</a>
        <a href="#classes">{en ? "Class schedule and group inquiries" : "수업 일정과 단체 문의"}</a>
      </div>
    </header>
    <section>
      <h2>{en ? "15-minute practice: from PDFs to an Excel register" : "15분 실습 · PDF를 읽고 엑셀 대장 만들기"}</h2>
      <ol className={styles.checklist}>
        <li><strong>{en ? "Find the evidence" : "근거 찾기"}</strong> · {en ? "Use the PDFs and the expected submissions list to make five decisions. If a file name and the document show different dates, which one would you use?" : "PDF와 제출 예정 목록을 보고 다섯 가지 판단을 합니다. 파일명과 본문의 날짜가 다르면 어느 쪽을 대장에 적을까요?"}</li>
        <li><strong>{en ? "Review your decisions" : "판단 돌아보기"}</strong> · {en ? "Compare your first answers with any changes on the results screen. Which detail made you change your mind?" : "결과 화면의 ‘내 판단’에서 처음 고른 답과 다시 고른 답을 비교하세요. 어떤 근거를 보고 생각이 바뀌었나요?"}</li>
        <li><strong>{en ? "Run it again and save" : "다시 돌리고 저장하기"}</strong> · {en ? "Check the register and draft messages, run the same files again and save the results to Excel. Then try seven new documents." : "접수 대장과 안내 초안을 확인하고 같은 자료를 다시 돌려 보세요. 결과를 엑셀로 저장한 뒤 새 자료 7건으로도 연습할 수 있습니다."}</li>
      </ol>
    </section>
    <section>
      <h2>{en ? "Workplace task: could a colleague run it next month?" : "실무 과제 · 다음 달에는 동료가 혼자 할 수 있을까요?"}</h2>
      <p>{en ? "Here’s an example of a task beyond the online practice. Build a process that checks fields extracted by AI against the original PDFs and the supplier list. Separate records that need a human check from missing submissions. Leave instructions for a colleague to run it on a new set of files." : "온라인 실습 다음 단계로 해 볼 실무 과제 예시입니다. AI가 뽑은 항목을 원문과 업체 명부에 대조하고, 사람이 확인할 건과 미제출 건을 나누는 절차를 만들어 보세요. 동료가 새 서류로도 따라 할 수 있게 실행 순서와 결과를 찾을 곳을 적어 둡니다."}</p>
      <h3>{en ? "Three checks before handing it over" : "동료에게 넘기기 전 실무 점검"}</h3>
      <ul className={styles.checklist}>
        <li>{en ? "Can you point to the source page for each date? If the date is blank or unreadable, did you leave it for review?" : "날짜를 확인한 원문 쪽을 찾을 수 있나요? 날짜가 비었거나 읽히지 않으면 추측하지 않고 따로 표시했나요?"}</li>
        <li>{en ? "Did you address each draft to the right supplier and avoid reminders for documents already sent or still under review?" : "받는 업체가 맞나요? 이미 제출했거나 확인을 기다리는 업체에 잘못된 독촉을 하지는 않았나요?"}</li>
        <li>{en ? "When a colleague switches to new files, are the old entries gone? Does a second run give the same register, review list and drafts without duplicates?" : "동료가 새 자료를 넣었을 때 이전 기록이 섞이지 않나요? 같은 자료를 두 번 돌려도 대장과 확인 목록, 안내 초안이 중복 없이 똑같나요?"}</li>
      </ul>
    </section>
    <section>
      <h2>{en ? "How far can two pieces of evidence take you?" : "근거 두 개로 어디까지 알 수 있을까요?"}</h2>
      <p>{en ? "Our pilot workbook practises reading a work situation step by step. Its context exercise asks who did what and when. A worked example then links two pieces of evidence to separate what we know from what we still need to ask." : "시범 워크북에서는 업무 상황을 차근차근 읽는 연습을 합니다. ‘맥락 이해 코스’에서 누가 언제 무엇을 했는지 짚고, ‘논리 경로 예제’에서 근거 두 개를 이어 확인한 사실과 더 물어볼 일을 나눕니다."}</p>
      <h3>{en ? "Try it with a delivery note" : "서류 접수에 적용해 보기"}</h3>
      <dl>
        <div><dt>{en ? "Two pieces of evidence" : "근거 두 개"}</dt><dd>{en ? "A supplier’s delivery note arrived by email today. The delivery date on the note is blank." : "오늘 이메일로 납품서가 도착했습니다. 납품서의 납품일 칸은 비어 있습니다."}</dd></div>
        <div><dt>{en ? "What we know" : "알 수 있는 것"}</dt><dd>{en ? "We received the document today. That doesn’t mean the goods arrived today." : "오늘은 서류를 받은 날입니다. 물건을 오늘 납품했다고 단정할 수는 없습니다."}</dd></div>
        <div><dt>{en ? "What to ask" : "보낼 문장"}</dt><dd>{en ? "“Thank you for the delivery note. Could you confirm the delivery date?”" : "“납품서는 잘 받았습니다. 납품일만 알려 주시겠어요?”"}</dd></div>
      </dl>
    </section>
    <section id="classes" className={styles.step}>
      <h2>{en ? "Class schedule and group inquiries" : "진행 수업 일정과 단체·기업 수업 문의"}</h2>
      <p>{en ? "Start the online practice any time. We’ll post dates for instructor-led classes here once confirmed." : "온라인 실습은 지금 바로 할 수 있습니다. 강사와 함께하는 수업은 일정이 정해지면 이곳에 안내합니다."}</p>
      <p>{en ? "For a group or company class, tell us the group size, preferred dates and the task you want to practise. Please leave out personal details and company files." : "단체·기업 수업은 예상 인원과 희망 일정, 연습하고 싶은 업무를 알려 주세요. 실제 회사 서류나 개인정보는 보내지 마세요."}</p>
      <div className={styles.downloads}>
        <a href={emailHref}>{BRAND.email}</a>
        <Link href="/contact">{en ? "Contact Twisdom →" : "트위즈덤에 문의하기 →"}</Link>
      </div>
    </section>
    <section>
      <h2>{en ? "Frequently asked questions" : "자주 묻는 질문"}</h2>
      {faq.map(([q, a, qe, ae]) => <details key={q}><summary>{en ? qe : q}</summary><p>{en ? ae : a}</p></details>)}
    </section>
    <p className={styles.note}>{en ? "All documents, companies and names in this practice are fictional." : "이 실습의 서류·업체·이름은 모두 교육용 가상 자료입니다."}</p>
  </article></PageFrame>;
}
