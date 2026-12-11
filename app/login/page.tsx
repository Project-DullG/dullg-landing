import { verifySession } from "@/lib/firebase/auth";
import { normalizeDashboardReturnPath, normalizeStudentGameReturnPath, postLoginPath } from "@/lib/auth-navigation";
import LoginForm from "./login-form";
import type { Metadata } from "next";
import { localizeMetadata, localizedRedirect } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return localizeMetadata({
    title: "로그인",
    description: "학원 관리와 학습 기록을 이어 보려면 로그인하세요.",
    robots: { index: false, follow: true },
  });
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const nextPath = normalizeDashboardReturnPath((await searchParams).next);
  const session = await verifySession();
  // Gallery participation requires a registered account. An anonymous session
  // must reach Google sign-in instead of immediately returning as a guest.
  const anonymousGallerySession = (normalizeStudentGameReturnPath(nextPath) !== null || nextPath === "/team/inquiries")
    && session?.firebase?.sign_in_provider === "anonymous";
  if (session && !anonymousGallerySession) return localizedRedirect(postLoginPath(session.role, nextPath));
  return <LoginForm nextPath={nextPath} />;
}
