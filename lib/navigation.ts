export type NavigationItem = {
  href: string;
  label: string;
};

export const home = { href: "/", label: "홈" };
const english = { href: "/english", label: "영어 학습" };
const community = { href: "/english/community", label: "학습 커뮤니티" };
const works = { href: "/works", label: "추리 게임" };
const projects = { href: "/mini-projects", label: "웹게임" };
const activity = { href: "/activity", label: "제작·활동 기록" };
const studio = { href: "/studio", label: "제작·협업 안내" };
const academy = { href: "/academy", label: "영어 수업팩" };
const sample = { href: "/academy/sample", label: "수업 자료 미리보기" };
const episode = { href: "/episode", label: "수업용 에피소드" };
const materials = { href: "/materials", label: "수강생 자료실" };
const about = { href: "/about", label: "트위즈덤 소개" };
const speaking = { href: "/speaking", label: "TOEIC Speaking · 기존 과정" };
const login = { href: "/login", label: "학원 관리 로그인" };
export const contact = { href: "/contact", label: "문의하기" };
export const journal = { href: "/english/journal", label: "나의 학습" };
/** The one action the header keeps in view: an academy asking for the free review pack. */
export const reviewPack = { href: "/academy/pilot#request", label: "무료 검토팩 요청" };
const review = { href: "/english/review", label: "표현 복습" };
const design = { href: "/english/about", label: "학습 설계" };

// What the studio makes comes first; the self-study app follows.
export const primaryNavigation = [home, works, academy, english, about, contact];
export const studioNavigation = [about, activity, contact];
export const desktopNavigation = primaryNavigation;
export const studyLogin = {
  href: login.href + "?next=" + encodeURIComponent(english.href),
  label: "영어 학습 로그인 →",
};
export const secondaryNavigation: Record<string, NavigationItem[]> = {
  [works.href]: [projects, activity, studio],
  [academy.href]: [sample, episode, materials],
  [english.href]: [community, journal],
};
export const mobileNavigation = [
  home,
  works,
  projects,
  academy,
  materials,
  english,
  community,
  journal,
  { ...activity, label: "활동 기록" },
  studio,
  about,
  { ...contact, label: "프로젝트·교육 문의" },
  reviewPack,
  studyLogin,
];
export const footerStudio = [works, projects, activity, studio, about];
export const footerLearning = [
  academy,
  materials,
  login,
  english,
  community,
  journal,
  review,
  design,
  speaking,
];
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
  { item: works, roots: [projects.href, activity.href, studio.href, "/games"] },
  { item: academy, roots: ["/episode", materials.href] },
  { item: english, roots: [speaking.href] },
];

// Prefer the nearest visible link (e.g. Activity on mobile, Mystery games on desktop).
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
