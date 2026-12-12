import { LearningEntry, type LearningEntryProps } from "@/components/english/learning-entry";
import { PageFrame } from "@/components/site";
import { pageMetadata } from "@/lib/metadata";
import { localizeMetadata } from "@/lib/i18n/server";

export async function generateMetadata() {
  return localizeMetadata(pageMetadata("/english", { ogImage: "/assets/english/bookshop.webp" }));
}
export default function EnglishPage({ searchParams }: LearningEntryProps) {
  return (
    <PageFrame>
      <LearningEntry searchParams={searchParams} />
    </PageFrame>
  );
}
