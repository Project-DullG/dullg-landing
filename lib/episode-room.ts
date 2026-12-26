import { verifySession } from "@/lib/firebase/auth";
import { publicRequestHost, publicRequestUrl } from "@/lib/hosting";

// Server only. Missing configuration never enables hosting or exposes student data.
export function episodeOrigin(): string | null {
  if (process.env.EPISODE_ROOM_ENABLED !== "1") return null;
  try {
    const url = new URL(process.env.EPISODE_GAME_ORIGIN ?? "");
    if (url.username || url.password || url.search || url.hash || url.pathname !== "/") return null;
    if (url.protocol === "https:") return url.origin;
    if (process.env.NODE_ENV === "development" && url.protocol === "http:" && url.hostname === "127.0.0.1") return url.origin;
  } catch { return null; }
  return null;
}

export async function canOpenEpisodeRoom() {
  if (!episodeOrigin() || (process.env.EPISODE_ROOM_KEY?.length ?? 0) < 32) return false;
  const ids = (process.env.EPISODE_HOST_UIDS || "").split(",").map(x => x.trim()).filter(Boolean);
  if (!ids.length) return false;
  const account = await verifySession();
  return !!account && account.firebase?.sign_in_provider !== "anonymous" && ids.includes(account.uid);
}

export async function openEpisodeRoom(request: Request): Promise<Response> {
  const origin = episodeOrigin();
  const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" };
  const fail = (status: number, body: string) => new Response(body, {status, headers:{...headers, "Content-Type": "text/plain; charset=utf-8"}});
  if (!origin) return fail(404, "지금은 온라인 연습방을 운영하지 않아요.");
  const host = publicRequestHost(request);
  const ref = request.headers.get("origin");
  const site = new URL(publicRequestUrl(request));
  if (request.method !== "POST" || !host || ref !== `${site.protocol}//${host}` || (request.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin") {
    return fail(403, "트위즈덤에서 다시 열어 주세요.");
  }
  if (!(await canOpenEpisodeRoom())) return fail(403, "승인된 진행자 계정으로 로그인한 뒤 다시 열어 주세요.");
  try {
    const result = await fetch(`${origin}/rooms`, {
      method: "POST", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000),
      headers: {Authorization: `Bearer ${process.env.EPISODE_ROOM_KEY}`},
    });
    if (result.ok) {
      const {room, host: ticket} = await result.json();
      if (typeof room === "string" && /^[A-HJ-NP-Z2-9]{8}$/.test(room) && typeof ticket === "string" && /^[a-f0-9]{64}$/.test(ticket)) {
        // The one-room host ticket travels in a fragment and is removed by the game on arrival.
        return new Response(null, {status: 303, headers: {...headers, Location: `${origin}/host#${room}.${ticket}`}});
      }
    }
  } catch { /* No service credentials, location or game data in the error response. */ }
  return fail(503, "방을 열지 못했어요. 이전 화면으로 돌아가 잠시 뒤 시도해 주세요.");
}
