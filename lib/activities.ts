import { getFundingProject, toKstDateString } from "./funding.ts";
import { riseAward } from "./recognition.ts";
import { youthArtsFestival } from "./festival.ts";
import { ulleungOnlineLecture } from "./ulleung-online.ts";
import { ulleungThirdLecture } from "./ulleung-third.ts";

export type ActivityRecord = {
  /** ISO date or ISO range "YYYY-MM-DD/YYYY-MM-DD" */
  date: string;
  type: "펀딩" | "교육" | "제작" | "수상" | "전시";
  title: string;
  body: string;
  href: string;
  ongoing?: boolean;
  image?: { src: string; alt: string };
};

const dg0 = getFundingProject("projectdg0");
const dg1 = getFundingProject("projectdg1");

export const activityRecords: ActivityRecord[] = [
  { ...ulleungThirdLecture, type: "교육" },
  { ...ulleungOnlineLecture, type: "교육" },
  { ...youthArtsFestival, type: "전시" },
  {
    date: "2026-09-05",
    type: "교육",
    title: "울릉고 리빙랩 특강",
    body: "울릉고 학생들과 게임을 체험하고, AI를 활용해 지역 소재로 콘텐츠를 기획했습니다.",
    href: "/activity/ulleung-high-living-lab",
    image: {
      src: "/assets/activities/ulleung-high-2026-09-05-workshop.jpg",
      alt: "얼굴을 흐림 처리한 울릉고 특강 참여자들의 모둠 활동",
    },
  },
  {
    date: "2026-07-04",
    type: "교육",
    title: "울릉군 생태관광 AI 교육",
    body: "관광 소재를 골라 AI로 홍보 문구를 작성하고 웹페이지를 만드는 실습을 진행했습니다.",
    href: "/activity/ulleung-ecotourism-ai",
    image: {
      src: "/assets/activities/ulleung-ecotourism-ai-2026-07-04-class.jpg",
      alt: "얼굴을 흐림 처리한 울릉군 생태관광 AI 교육 참여자들의 실습",
    },
  },
  {
    date: "2026-07-01",
    type: "제작",
    title: "영어 미스터리 수업팩",
    body: "영어 단서를 읽고 근거를 쓰는 4차시 수업용 시제품과 파일럿을 준비하고 있습니다.",
    href: "/academy",
    ongoing: true,
  },
  {
    date: `${dg1.startsOn}/${dg1.endsOn}`,
    type: "펀딩",
    title: dg1.title,
    body: "레드가 죽은 연구소, 미식의 대가, 의사가 너무 많아!를 한 프로젝트로 공개했습니다.",
    href: dg1.url,
  },
  {
    date: riseAward.date,
    type: "수상",
    title: riseAward.title,
    body: `${riseAward.team}팀으로 참가해 ${riseAward.description}`,
    href: riseAward.source,
  },
  {
    date: `${dg0.startsOn}/${dg0.endsOn}`,
    type: "펀딩",
    title: dg0.title,
    body: "첫 실물 머더미스터리 프로젝트를 텀블벅에서 공개했습니다.",
    href: dg0.url,
  },
];

export const photographedClasses = activityRecords.filter(
  (record): record is ActivityRecord & { image: NonNullable<ActivityRecord["image"]> } =>
    record.type === "교육" && !!record.image,
);

const startOf = (r: ActivityRecord) => r.date.split("/")[0];
export function isUpcoming(record: ActivityRecord, today: Date = new Date()): boolean {
  return startOf(record) > toKstDateString(today);
}
export function formatActivityDate(record: ActivityRecord): string {
  if (record.ongoing) return "진행 중";
  const [a, b] = record.date.split("/");
  const dots = (s: string) => s.replaceAll("-", ".");
  return b ? `${dots(a)}—${dots(b.slice(0, 4) === a.slice(0, 4) ? b.slice(5) : b)}` : dots(a);
}
