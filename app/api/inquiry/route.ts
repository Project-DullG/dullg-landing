import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { communityOriginAllowed } from "@/lib/english/community";
import { checkInquiry } from "@/lib/inquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

/** Stores a review-pack or pilot request so it is never lost when the email relay is down. */
export async function POST(request: Request) {
  if (!communityOriginAllowed(request.headers.get("origin"), request.url, request.headers.get("host")))
    return Response.json({ ok: false, message: "현재 사이트에서 다시 시도해 주세요." }, { status: 403, headers: noStore });
  const raw = await request.text();
  if (raw.length > 2000)
    return Response.json({ ok: false, message: "입력 내용이 너무 깁니다." }, { status: 413, headers: noStore });
  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("shape");
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ ok: false, message: "요청 형식을 확인해 주세요." }, { status: 400, headers: noStore });
  }
  // Bots fill the hidden field; answer as if accepted and store nothing.
  if (typeof body._honey === "string" && body._honey) return Response.json({ ok: true }, { headers: noStore });
  const result = checkInquiry(body);
  if (!result.ok)
    return Response.json({ ok: false, field: result.field, message: result.message }, { status: 400, headers: noStore });
  try {
    const ref = await getAdminDb()
      .collection("inquiries")
      .add({
        ...result.inquiry,
        consent: true,
        page: typeof body.page === "string" ? body.page.slice(0, 120) : "",
        status: "new",
        createdAt: FieldValue.serverTimestamp(),
      });
    return Response.json({ ok: true, id: ref.id }, { headers: noStore });
  } catch {
    return Response.json({ ok: false, message: "저장하지 못했습니다." }, { status: 503, headers: noStore });
  }
}
