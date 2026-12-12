import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { canOpenEpisodeRoom } from "@/lib/episode-room";
import { ReviewDesk } from "./review-desk";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

// This grants access to an empty viewer, never to a file. The host must supply
// their own release. Bind rechecks to this login without exposing its cookie.
async function hostSession() {
  if (!(await canOpenEpisodeRoom())) return null;
  const value = (await cookies()).get("session")?.value;
  return value ? createHash("sha256").update("episode-review:").update(value).digest("hex") : null;
}

export default async function EpisodeReview() {
  const session = await hostSession();
  if (!session) notFound();

  async function recheck() {
    "use server";
    return Boolean(session) && (await hostSession()) === session;
  }

  return <ReviewDesk en={(await getLocale()) === "en"} recheckAction={recheck} />;
}
