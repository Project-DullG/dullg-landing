import { cookies } from "next/headers";
import { englishLibrary } from "@/lib/english/library";
import { isEnglishLevel } from "@/lib/english/progress";
import { EnglishHub } from "./hub";

export type LearningEntryProps = { searchParams: Promise<{ level?: string | string[] }> };

/** A cookie is only a loading hint. The private progress API still verifies the actual session. */
export async function LearningEntry({
  searchParams,
  home,
}: LearningEntryProps & { home?: boolean }) {
  const [params, jar] = await Promise.all([searchParams, cookies()]);
  const initialLevel = isEnglishLevel(params.level) ? params.level : "standard";
  const checkSession = Boolean(jar.get("session")?.value);
  return (
    <EnglishHub
      key={`${initialLevel}:${checkSession}`}
      episodes={englishLibrary()}
      home={home}
      initialLevel={initialLevel}
      checkSession={checkSession}
    />
  );
}
