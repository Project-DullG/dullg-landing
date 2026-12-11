import { verifySession } from "@/lib/firebase/auth";
import { inquiryViewerAllowed } from "@/lib/inquiry";
import { BRAND } from "@/lib/site-config";

type Session = Awaited<ReturnType<typeof verifySession>>;

// Reuse the already verified dashboard session. No Firestore query for guests or other roles.
export function inquiryTeamAccess(session: Session): "guest" | "denied" | "team" {
  if (!session || session.firebase?.sign_in_provider === "anonymous") return "guest";
  return inquiryViewerAllowed(
    session.email,
    session.email_verified,
    process.env.INQUIRY_VIEWER_EMAILS,
    BRAND.email,
  )
    ? "team"
    : "denied";
}
