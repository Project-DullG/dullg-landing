import { ulleungPresentation } from "./presentations.ts";
import { lesson4 } from "./lesson4.ts";

export const episodeTitle = "집에 가고 싶어!";
export const episodeSubtitle = "학원 보충반 미스터리 추리 게임";
export const episodeFullTitle = `${episodeTitle} — ${episodeSubtitle}`;

export const educationFacts = [
  ["4차시", "어휘부터 영어 사건 보고서까지"],
  ["초6~중1", "권장 학년 · 첫 시범 운영 기준"],
  ["4~16명", "4명씩 1팀 · 1~4팀 운영안"],
  ["30분 이내", "교사 수업 준비 시간 목표"],
] as const;

export const curriculum = [
  {
    session: "01",
    title: "단어와 배경을 익히다",
    label: "준비",
    body: "사건이 일어난 장소와 두 열쇠를 먼저 보고, 이야기에 나오는 핵심 어휘·문법과 배경 지식을 익힙니다.",
    output: "어휘·문법 활동",
  },
  {
    session: "02",
    title: "이야기를 읽다",
    label: "읽기",
    body: "네 학생을 만나고 사건 이야기를 읽습니다. 이야기는 게임이 시작되는 장면에서 멈추고, 이해 문제로 내용을 확인합니다.",
    output: "독해 문제 · 인물 파악",
  },
  {
    session: "03",
    title: "게임으로 추리하다",
    label: "추리",
    body: "한 사람이 한 인물을 맡아 영어 카드를 근거로 묻고 확인합니다. 게임 중에는 탐정 메모에 판단과 다음 행동을 적습니다.",
    output: "탐정 메모 · 최종 투표",
  },
  {
    session: "04",
    title: "사건의 결론과 근거를 영어로 쓴다",
    label: "보고",
    body: "게임과 엔딩이 끝난 뒤에만 펼칩니다. 진상을 확인하고 처음 답을 돌아본 뒤, 동기와 방법, 자기 판단을 영어 사건 보고서로 씁니다.",
    output: "영어 사건 보고서",
  },
] as const;

type CourseMaterial = {
  kind: "온라인 실습" | "발표 자료" | "강의노트" | "강의·실습 자료";
  title: string;
  meta: string;
  description: string;
  href: string;
};

export const courseMaterials: CourseMaterial[] = [
  {
    title: "AI 업무자동화 실무 · 서류 접수 실습",
    kind: "온라인 실습",
    meta: "약 15분 · 2026년 12월",
    description: "가상 서류 6건으로 접수 대장과 안내 초안 만들기 · 중복과 잘못된 독촉 점검",
    href: "/materials/ai-office",
  },
  {
    title: lesson4.title,
    kind: "발표 자료",
    meta: lesson4.meta,
    description: lesson4.description,
    href: lesson4.href,
  },
  {
    title: "울릉고 리빙랩 3차시",
    kind: "발표 자료",
    meta: "울릉고등학교 · 2026년 9월 19일",
    description: "창업 사례·사업모델·AI 활용·팀 구성 · 발표자료 58쪽",
    href: "/materials/ulleung-high-lesson-2",
  },
  {
    title: "모두의 창업 · 아이디어부터 신청서까지",
    kind: "강의노트",
    meta: "울릉도 학생 대상 온라인 강의 · 2026년 9월 16일",
    description: "수업 다시보기 강의노트 · 마스터 프롬프트 v2.0 · 신청 매뉴얼",
    href: "/materials/modoo-startup",
  },
  {
    title: "울릉고 리빙랩 특강",
    kind: "발표 자료",
    meta: "울릉고등학교 · 2026년 9월 5일",
    description: `발표자료 ${ulleungPresentation.slides.length}쪽`,
    href: ulleungPresentation.href,
  },
  {
    title: "울릉군 생태관광 AI 교육",
    kind: "강의·실습 자료",
    meta: "울릉군 · 2026년 7월 4일 · 울릉고등학교 전산실",
    description: "AI 기초부터 관광 홍보 웹페이지 제작까지 · 수업 자료와 현장 기록",
    href: "/materials/ulleung-ecotourism-ai",
  },
];
