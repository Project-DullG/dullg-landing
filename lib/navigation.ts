export type NavigationItem = {
  href: string;
  label: string;
};

export const home = { href: "/", label: "홈" };
const english = { href: "/english", label: "영어 학습" };
const community = { href: "/english/community", label: "학습 커뮤니티" };
const studio = { href: "/studio", label: "작품·활동" };
const academy = { href: "/academy", label: "수업·교육 협업" };
const about = { href: "/about", label: "브랜드 소개" };
const activity = { href: "/activity", label: "제작·활동 기록" };
const works = { href: "/works", label: "작품과 펀딩" };
const projects = { href: "/mini-projects", label: "웹게임" };
const materials = { href: "/materials", label: "수강생 자료실" };
const speaking = { href: "/speaking", label: "TOEIC Speaking · 기존 과정" };
const login = { href: "/login", label: "학원 관리 로그인" };
export const contact = { href: "/contact", label: "문의하기" };
export const journal = { href: "/english/journal", label: "나의 학습" };
const review = { href: "/english/review", label: "표현 복습" };
const design = { href: "/english/about", label: "학습 설계" };

export const primaryNavigation = [home, english, community, studio, academy, about];
export const studioNavigation = [about, activity, contact];
export const desktopNavigation = [...primaryNavigation, journal];
export const studyLogin = {
  href: login.href + "?next=" + encodeURIComponent(english.href),
  label: "영어 학습 로그인 →",
};
export const secondaryNavigation: Record<string, NavigationItem[]> = {
  [studio.href]: [works, projects, activity],
  [academy.href]: [materials, contact],
};
export const mobileNavigation = [
  home, english, community, studio, projects, academy, about, journal,
  studyLogin,
  works,
  { ...activity, label: "활동 기록" },
  materials,
  { ...contact, label: "교육·제작 협업 문의" },
];
export const footerStudio = [studio, projects, works, activity, about, academy, materials, login];
export const footerLearning = [english, community, journal, review, design, speaking];

export const studyLinks = [
  { ...english, label: "학습 홈", icon: "home" },
  { href: "/english/library", label: "콘텐츠 찾기", icon: "search" },
  { href: "/english/courses", label: "학습 코스", icon: "map" },
  { ...journal, icon: "journal" },
] as const;
export const studyTools = [
  { ...review, icon: "review" },
  { ...community, label: "커뮤니티", icon: "community" },
  { ...design, icon: "design" },
] as const;
export const studyNavigation = [...studyLinks, ...studyTools];

function normalizePath(path: string) {
  return (
    path
      .split(/[?#]/, 1)[0]
      .replace(/^\/en(?=\/|$)/, "")
      .replace(/\/+$/, "") || "/"
  );
}

const sections = [
  { item: studio, roots: [projects.href, works.href, activity.href, "/games"] },
  { item: academy, roots: ["/episode", materials.href] },
  { item: english, roots: [speaking.href] },
];

// Prefer the nearest visible link (e.g. Activity on mobile, Studio on desktop).
export function currentNavigation(pathname: string, items: readonly NavigationItem[]) {
  const path = normalizePath(pathname);
  const within = (root: string) => path === root || path.startsWith(root + "/");
  const section = sections.find(({ roots }) => roots.some(within))?.item;
  let current: NavigationItem | undefined;
  let depth = 0;
  for (const item of items) {
    const href = normalizePath(item.href);
    if (path === href) return item.href;
    if (within(href) && href.length > depth) {
      current = item;
      depth = href.length;
    } else if (!current && href === section?.href) {
      current = item;
    }
  }
  return current?.href;
}
