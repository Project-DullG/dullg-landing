import { allEnglishContent, getEnglishEpisode } from "./catalog.ts";
import { isEnglishLevel } from "./progress.ts";
import type { EnglishLevel, EnglishProgress } from "./types.ts";
import { getEnglishCourse, type EnglishCourse, type EnglishCourseUnit } from "./course-content.ts";

export { coursesEnglishDictionary, englishCourses, getEnglishCourse } from "./course-content.ts";
export type { EnglishCourse, EnglishCourseText, EnglishCourseUnit } from "./course-content.ts";

export type EnglishCourseUnitState = EnglishCourseUnit & {
  count: number;
  total: number;
  completed: boolean;
  inProgress: boolean;
};
export type EnglishCourseState = {
  units: EnglishCourseUnitState[];
  completedUnits: number;
  totalUnits: number;
  percent: number;
  allComplete: boolean;
  nextUnit: EnglishCourseUnitState | undefined;
};

/** Count only current required IDs; old completion timestamps cannot complete expanded content. */
export function getCourseState(
  course: EnglishCourse,
  progress: EnglishProgress | null | undefined,
): EnglishCourseState {
  const seen = new Set<string>();
  const units = course.units.map((item): EnglishCourseUnitState => {
    const content = getEnglishEpisode(item.contentId);
    if (!content) throw new RangeError(`Unknown English course content: ${item.contentId}`);
    if (seen.has(item.contentId))
      throw new RangeError(`Duplicate English course content: ${item.contentId}`);
    seen.add(item.contentId);
    const requiredTaskIds = [...new Set(content.tasks.map((task) => task.id))];
    const completedTaskIds = new Set(progress?.episodes[content.id]?.completedTasks || []);
    const count = requiredTaskIds.filter((id) => completedTaskIds.has(id)).length;
    const completed =
      requiredTaskIds.length > 0 && requiredTaskIds.every((id) => completedTaskIds.has(id));
    return {
      ...item,
      count,
      total: requiredTaskIds.length,
      completed,
      inProgress: count > 0 && !completed,
    };
  });
  const completedUnits = units.filter((item) => item.completed).length;
  const allComplete = units.length > 0 && units.every((item) => item.completed);
  const totalTasks = units.reduce((total, item) => total + item.total, 0);
  const completedTasks = units.reduce((total, item) => total + item.count, 0);
  // Partial work contributes to the percentage, but an unfinished course never reads 100%.
  const percent = allComplete
    ? 100
    : totalTasks > 0
      ? Math.min(99, Math.floor((completedTasks / totalTasks) * 100))
      : 0;
  let nextUnit: EnglishCourseUnitState | undefined;
  let latest = -Infinity;
  for (const item of units) {
    if (!item.inProgress) continue;
    const updatedAt = progress?.episodes[item.contentId]?.updatedAt;
    const parsed = typeof updatedAt === "string" ? Date.parse(updatedAt) : NaN;
    const date = Number.isFinite(parsed) ? parsed : -Infinity;
    // Ties and missing dates retain course order; completing a unit removes it from candidates.
    if (!nextUnit || date > latest) {
      nextUnit = item;
      latest = date;
    }
  }
  nextUnit ??= units.find((item) => !item.completed);
  return { units, completedUnits, totalUnits: units.length, percent, allComplete, nextUnit };
}

/** Guest page changes carry no saved history, so follow the current unit's course position. */
export function getCourseFollowUp(
  course: EnglishCourse,
  progress: EnglishProgress | null | undefined,
  currentContentId: string,
  hasSavedAccount: boolean,
): EnglishCourseUnitState | undefined {
  if (hasSavedAccount) return getCourseState(course, progress).nextUnit;
  const currentIndex = course.units.findIndex((item) => item.contentId === currentContentId);
  if (currentIndex < 0 || !getEnglishEpisode(currentContentId)) return undefined;
  return getCourseState(course, progress).units[currentIndex + 1];
}

/** Invalid targets return null; unrelated course queries are omitted instead of creating a dead end. */
export function getCourseHref(
  contentId: string,
  level: EnglishLevel,
  options: { replay?: boolean; courseId?: string } = {},
): string | null {
  if (!isEnglishLevel(level)) return null;
  const content = allEnglishContent.find((item) => item.id === contentId);
  if (!content) return null;
  const route = content.format === "practice" ? "practice" : "play";
  const query = new URLSearchParams({ level });
  if (options.replay === true) query.set("replay", "1");
  if (options.courseId) {
    const course = getEnglishCourse(options.courseId);
    if (course?.units.some((item) => item.contentId === contentId)) query.set("course", course.id);
  }
  return `/english/${route}/${encodeURIComponent(content.id)}?${query.toString()}`;
}
