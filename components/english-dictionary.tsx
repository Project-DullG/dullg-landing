"use client";
import { use, type ReactNode } from "react";
import { useLocale } from "next-intl";
import { loadMessages } from "#i18n-dictionary";

// The page is already readable from the server. Hydration below this point waits for the
// dictionary, so client components never render Korean over English text.
export function EnglishDictionary({ children }: { children: ReactNode }) {
  const locale = useLocale();
  if (typeof window !== "undefined" && locale === "en") use(loadMessages());
  return children;
}
