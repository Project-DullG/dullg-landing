import { englishEpisodes } from "./english/catalog.ts";
import { englishPracticePacks } from "./english/practice.ts";

export type RouteGroup = "learning" | "studio" | "education" | "resources";
export type PublicRoute = {
  path: string;
  title: string;
  description: string;
  group: RouteGroup;
  priority: number;
  changeFrequency: "weekly" | "monthly" | "yearly";
  noIndex?: boolean;
};

export const publicRoutes: PublicRoute[] = [
  {
    path: "/certificates",
    title: "교육 참여 수료증",
    description: "울릉도·독도 지역 콘텐츠 제작 교육 참여자를 위한 수료증 발급 페이지입니다.",
    group: "resources",
    priority: 0.2,
    changeFrequency: "yearly",
    noIndex: true,
  },
  {
    path: "/studio",
    title: "작품·활동",
    description: "트위즈덤의 작품과 웹게임, 제작 영상, 교육 현장과 활동 기록을 함께 살펴봅니다.",
    group: "studio",
    priority: 0.8,
    changeFrequency: "weekly",
  },
  {
    path: "/english",
    title: "영어 학습",
    description:
      "방탈출·추리·동화 속에서 읽고 듣고 쓰고 말하는 영어. 내 난이도로 이야기를 풀고 배운 표현을 복습합니다.",
    group: "learning",
    priority: 0.95,
    changeFrequency: "weekly",
  },
  {
    path: "/english/library",
    title: "영어 콘텐츠 찾기",
    description:
      "이야기·회화·문장·리딩을 학습 목표와 난이도별 맛보기로 살펴보고 내게 맞는 영어 콘텐츠를 고릅니다.",
    group: "learning",
    priority: 0.9,
    changeFrequency: "weekly",
  },
  {
    path: "/english/courses",
    title: "영어 학습 코스",
    description:
      "처음부터 차근차근, 일상 회화, 단서 읽기, 읽고 말하기. 이야기와 집중 연습을 목적에 맞는 순서로 함께 배웁니다.",
    group: "learning",
    priority: 0.85,
    changeFrequency: "weekly",
  },
  {
    path: "/english/journal",
    title: "나의 영어 학습",
    description:
      "이어 할 학습, 최근 7일 기록과 검색할 수 있는 배운 표현 노트를 한곳에서 확인합니다.",
    group: "learning",
    priority: 0.3,
    changeFrequency: "weekly",
    noIndex: true,
  },
  {
    path: "/english/community",
    title: "학습 커뮤니티",
    description: "닉네임으로 학습 이야기를 나누고 서로 응원하는 트위즈덤 영어 학습 커뮤니티.",
    group: "learning",
    priority: 0.7,
    changeFrequency: "weekly",
  },
  {
    path: "/english/about",
    title: "영어 학습 설계",
    description:
      "이야기 속 과제, 표현 인출과 간격 복습을 어떻게 영어 학습에 연결했는지 설명합니다.",
    group: "learning",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    path: "/english/review",
    title: "표현 복습",
    description: "계정에 저장한 표현을 시간이 지난 뒤 보기 없이 떠올리는 개인 복습실.",
    group: "learning",
    priority: 0.3,
    changeFrequency: "weekly",
    noIndex: true,
  },
  ...englishEpisodes.map(
    (episode): PublicRoute => ({
      path: `/english/play/${episode.id}`,
      title: episode.title,
      description: episode.synopsis,
      group: "learning",
      priority: 0.8,
      changeFrequency: "monthly",
    }),
  ),
  ...englishPracticePacks.map(
    (pack): PublicRoute => ({
      path: `/english/practice/${pack.id}`,
      title: pack.title,
      description: pack.synopsis,
      group: "learning",
      priority: 0.6,
      changeFrequency: "monthly",
    }),
  ),
  {
    path: "/games/wallbreak",
    title: "벽꿍! 균열의 석공",
    description:
      "내 벽을 세워 적을 박고 부수는 액션 로그라이트. 벽 속에 잠든 마을 사람을 구하고, 숲 · 동굴 · 심연 · 성벽 균열을 돌파해 탑에 다가가세요.",
    group: "studio",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/games/ulleung-marble",
    title: "울릉마블",
    description:
      "4–8명이 일곱 라운드 동안 여행지와 카드를 고르는 울릉도·독도 여행 보드게임. 플레이 영상과 모든 구성품, 함께 쓰는 게임 테이블을 살펴보세요.",
    group: "studio",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/activity/ulleung-high-session-3",
    title: "울릉고 방문 특강 · 3차시",
    description: "2026년 9월 19일 토요일 울릉고등학교에서 진행한 3차시 방문 특강 기록과 수업자료.",
    group: "studio",
    priority: 0.6,
    changeFrequency: "yearly",
  },
  {
    path: "/materials/modoo-startup",
    title: "모두의 창업 · 아이디어부터 신청서까지",
    description:
      "9월 16일 온라인 강의자료: AI로 아이디어 정리하기, 신청서 작성, 프롬프트와 신청 매뉴얼 다운로드.",
    group: "resources",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    path: "/materials/ulleung-high-lesson-4",
    title: "울릉고 리빙랩 4차시",
    description:
      "AI로 역사·관광자원 기반 보드게임 또는 체험형 교구의 기획안과 설계안을 작성하는 60분 수업자료.",
    group: "resources",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    path: "/activity/ulleung-online-startup-2026",
    title: "울릉도 학생 대상 모두의 창업 온라인 강의",
    description: "2026년 9월 16일 울릉도 학생들을 대상으로 진행한 모두의 창업 온라인 강의 기록.",
    group: "studio",
    priority: 0.6,
    changeFrequency: "yearly",
  },
  {
    path: "/games/last-screening",
    title: "잔향 탐정",
    description:
      "인물의 진술과 현장 기록을 조사하는 1인 추리 게임. 장편 사건 3편과 짧은 의뢰를 제공합니다.",
    group: "studio",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    path: "/materials/ulleung-high-lesson-2",
    title: "울릉고 리빙랩 3차시",
    description: "9월 19일 수업자료: 고객 찾기, 사업 기획, 조직과 역할, 다음 조사 계획.",
    group: "resources",
    priority: 0.5,
    changeFrequency: "monthly",
  },
  {
    path: "/activity/ulsan-youth-arts-2026",
    title: "2026 울산 중구 청년예술제",
    description:
      "청년디딤터 부스에서 단서공방의 머더미스터리 실물 작품과 캐릭터 자료를 전시했습니다.",
    group: "studio",
    priority: 0.6,
    changeFrequency: "yearly",
  },
  {
    path: "/speaking",
    title: "스피킹 공부",
    description: "구글 로그인과 인증코드로 접속하는 토익스피킹 연습실입니다.",
    group: "learning",
    priority: 0.3,
    changeFrequency: "monthly",
    noIndex: true,
  },
  {
    path: "/",
    title: "홈",
    description:
      "트위즈덤은 반전이 있는 추리 게임과 교육 콘텐츠를 만듭니다. 추리 게임, 이야기로 배우는 영어, 교육 활동을 둘러보세요.",
    group: "learning",
    priority: 1,
    changeFrequency: "weekly",
  },
  {
    path: "/works",
    title: "작품과 펀딩",
    description: "공개한 작품을 한 편씩 살펴보고 펀딩 기록을 확인합니다.",
    group: "studio",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    path: "/mini-projects",
    title: "웹게임",
    description:
      "트위즈덤이 제작한 퍼즐·카드·아케이드 게임. 지뢰찾기, 솔리테어, 스도쿠와 블록 퍼즐을 소개합니다.",
    group: "studio",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    path: "/activity",
    title: "제작·활동 기록",
    description: "트위즈덤의 교육 현장, 텀블벅 펀딩과 수상 기록을 확인합니다.",
    group: "studio",
    priority: 0.7,
    changeFrequency: "weekly",
  },
  {
    path: "/activity/ulleung-high-living-lab",
    title: "울릉고 리빙랩 특강",
    description: "2026년 9월 5일 교육 활동과 공개 자료를 확인합니다.",
    group: "studio",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    path: "/activity/ulleung-ecotourism-ai",
    title: "울릉군 생태관광 AI 교육",
    description: "2026년 7월 4일 교육 내용과 개인정보 보호 처리된 현장 사진을 확인합니다.",
    group: "studio",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    path: "/about",
    title: "브랜드 소개",
    description:
      "트위즈덤의 이름에 담긴 Twist + Wisdom의 의미와 게임·교육 제작 활동, 단서공방으로 활동한 이력을 소개합니다.",
    group: "studio",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    path: "/academy",
    title: "교육 수업팩 소개",
    description: "대상, 구성과 사용 장면, 함께 제공되는 운영 도구를 한눈에 봅니다.",
    group: "education",
    priority: 0.9,
    changeFrequency: "weekly",
  },
  {
    path: "/academy/curriculum",
    title: "4차시 수업 흐름",
    description: "어휘·배경, 읽기, 게임, 영어 사건 보고서로 이어지는 차시별 흐름을 확인합니다.",
    group: "education",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/academy/sample",
    title: "수업 자료 미리보기",
    description: "단서 카드, 사건 자료, 규칙서와 교사용 자료의 실물을 확인합니다.",
    group: "education",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/episode",
    title: "수업용 에피소드",
    description: "수업에 사용하는 첫 사건의 배경과 인물을 살펴봅니다.",
    group: "education",
    priority: 0.8,
    changeFrequency: "monthly",
  },
  {
    path: "/academy/pilot",
    title: "파일럿 운영 안내",
    description: "진행 절차, 확인 기준과 무료 검토팩 요청 양식을 안내합니다.",
    group: "education",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    path: "/materials",
    title: "수강생 자료실",
    description: "지난 교육에서 사용한 공개 자료를 과정별로 모았습니다.",
    group: "resources",
    priority: 0.7,
    changeFrequency: "monthly",
  },
  {
    path: "/materials/ai-office",
    title: "AI 업무자동화 실무 · 서류 접수 실습",
    description: "가상 협력사 서류 6건으로 15분간 접수 대장과 안내 초안을 만듭니다. 같은 자료를 다시 돌려 중복과 잘못된 독촉이 없는지 확인해 보세요.",
    group: "resources",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    path: "/materials/ulleung-high-living-lab",
    title: "울릉고 리빙랩 특강 발표자료",
    description: "발표자료 15쪽을 웹에서 바로 확인합니다.",
    group: "resources",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    path: "/materials/ulleung-ecotourism-ai",
    title: "울릉군 생태관광 AI 교육 자료",
    description: "2026년 7월 4일 교육 자료와 개인정보 보호 처리된 현장 사진을 확인합니다.",
    group: "resources",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    path: "/contact",
    title: "문의하기",
    description: "작품과 교육 운영에 관한 질문을 남길 수 있습니다.",
    group: "resources",
    priority: 0.6,
    changeFrequency: "monthly",
  },
  {
    path: "/privacy",
    title: "개인정보 처리 안내",
    description: "검토팩 요청 과정에서 수집하는 정보와 처리 방식을 확인합니다.",
    group: "resources",
    priority: 0.3,
    changeFrequency: "yearly",
  },
  {
    path: "/sitemap",
    title: "전체 페이지",
    description: "사이트의 모든 페이지를 목적별로 안내합니다.",
    group: "resources",
    priority: 0.4,
    changeFrequency: "monthly",
  },
];

export function getRoute(path: string): PublicRoute {
  const route = publicRoutes.find((r) => r.path === path);
  if (!route) throw new Error(`Unknown public route: ${path}`);
  return route;
}
