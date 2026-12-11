"use server";

import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { verifySession } from "@/lib/firebase/auth";
import { getAdminDb } from "@/lib/firebase/admin";
import { loginPath } from "@/lib/auth-navigation";
import { localizedRedirect } from "@/lib/i18n/server";
import { inquiryTeamAccess } from "@/lib/inquiry-team-access";
import {
  INBOX_PATH,
  inboxHref,
  inboxStatus,
  inboxView,
  readCursor,
  statusChange,
  validInquiryId,
  validVersion,
  type InboxNotice,
} from "@/lib/inquiry-inbox";

export async function changeInquiryStatus(form: FormData): Promise<void> {
  const access = inquiryTeamAccess(await verifySession());
  if (access === "guest") return localizedRedirect(loginPath(INBOX_PATH));
  if (access !== "team") notFound();
  const view = inboxView(form.get("view"));
  const cursor = readCursor(form.get("after"));
  const id = form.get("id");
  const target = inboxStatus(form.get("target"));
  const rawVersion = form.get("version");
  const version =
    typeof rawVersion === "string" && /^\d+$/.test(rawVersion) ? Number(rawVersion) : -1;
  let notice: InboxNotice = "invalid";
  if (validInquiryId(id) && target && validVersion(version)) {
    try {
      const db = getAdminDb();
      const ref = db.collection("inquiries").doc(id);
      notice = await db.runTransaction(async (tx): Promise<InboxNotice> => {
        const record = await tx.get(ref);
        if (!record.exists) return "missing";
        const change = statusChange(
          record.get("status"),
          record.get("statusVersion"),
          target,
          version,
        );
        if (change !== "update") return change;
        tx.update(ref, {
          status: target,
          statusVersion: version + 1,
          answeredAt: target === "answered" ? FieldValue.serverTimestamp() : FieldValue.delete(),
        });
        return "saved";
      });
    } catch {
      notice = "failed";
    }
  }
  revalidatePath(INBOX_PATH);
  revalidatePath(`/en${INBOX_PATH}`);
  return localizedRedirect(inboxHref(view, cursor, notice));
}
