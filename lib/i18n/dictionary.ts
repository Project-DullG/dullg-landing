// The whole English dictionary. Servers and tests import it directly; browsers get
// dictionary.browser.ts instead (see "imports" in package.json) so Korean pages never download it.
import dictionary from "./en.json" with { type: "json" };
import interfaceDictionary from "./en-interface.json" with { type: "json" };
import communityDictionary from "./en-community.json" with { type: "json" };
import englishDictionary from "./en-english.json" with { type: "json" };
import revisedStoryDictionary from "./en-stories-revised.json" with { type: "json" };
import newStoryDictionary from "./en-stories-new.json" with { type: "json" };
import playerStoryDictionary from "./en-player-story.json" with { type: "json" };
import { practiceEnglishDictionary } from "../english/practice.ts";
import { coursesEnglishDictionary } from "../english/course-content.ts";
import { guidesEnglishDictionary } from "../english/content-guides.ts";
import libraryDictionary from "./en-library.json" with { type: "json" };
import homeV2Dictionary from "./en-home-v2.json" with { type: "json" };
import playerV2Dictionary from "./en-player-v2.json" with { type: "json" };
import discoveryV2Dictionary from "./en-discovery-v2.json" with { type: "json" };
import storyPolishDictionary from "./en-story-polish.json" with { type: "json" };
import studyDictionary from "./en-study.json" with { type: "json" };
import studyNavigationDictionary from "./en-study-navigation.json" with { type: "json" };
import reviewQueueDictionary from "./en-review-queue.json" with { type: "json" };
import brandDictionary from "./en-brand.json" with { type: "json" };
import certificateDictionary from "./en-certificates.json" with { type: "json" };
import debateDictionary from "./en-debate-2611.json" with { type: "json" };
import teamInquiryDictionary from "./en-inquiry-team.json" with { type: "json" };
import intakeDictionary from "./en-inquiry-intake.json" with { type: "json" };
import cardLevelsDictionary from "./en-card-levels.json" with { type: "json" };
import polishHomeDictionary from "./en-polish-home.json" with { type: "json" };
import polishAcademyDictionary from "./en-polish-academy.json" with { type: "json" };
import polishWorksDictionary from "./en-polish-works.json" with { type: "json" };
import polishPagesDictionary from "./en-polish-pages.json" with { type: "json" };
import { normalizeText } from "./normalize.ts";

export const messages: Record<string, string> = Object.fromEntries(
  Object.entries({
    ...dictionary,
    ...interfaceDictionary,
    ...communityDictionary,
    ...englishDictionary,
    ...revisedStoryDictionary,
    ...newStoryDictionary,
    ...playerStoryDictionary,
    ...practiceEnglishDictionary,
    ...coursesEnglishDictionary,
    ...guidesEnglishDictionary,
    ...libraryDictionary,
    ...studyDictionary,
    ...studyNavigationDictionary,
    ...reviewQueueDictionary,
    ...homeV2Dictionary,
    ...playerV2Dictionary,
    ...discoveryV2Dictionary,
    ...storyPolishDictionary,
    ...brandDictionary,
    ...certificateDictionary,
    ...debateDictionary,
    ...teamInquiryDictionary,
    ...intakeDictionary,
    ...cardLevelsDictionary,
    ...polishHomeDictionary,
    ...polishAcademyDictionary,
    ...polishWorksDictionary,
    ...polishPagesDictionary,
  }).map(([key, value]) => [normalizeText(key), value]),
);

export const loadMessages = (): Promise<void> => Promise.resolve();
