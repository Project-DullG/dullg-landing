import { FieldValue } from "firebase-admin/firestore";
import { after } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { communityOriginAllowed } from "@/lib/english/community";
import { receiveInquiry, saveInquiry, scheduleInquiryNotice } from "@/lib/inquiry-intake-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return receiveInquiry(request, {
    originAllowed: communityOriginAllowed,
    save: (key, fields) => saveInquiry(getAdminDb(), key, fields, FieldValue.serverTimestamp()),
    onNewCommit: () => scheduleInquiryNotice(process.env, after, fetch),
  });
}
