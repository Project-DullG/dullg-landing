// 사이트 주소를 한 번에 바꾼다. 기본은 미리 보기이고, --write를 붙여야 파일을 고친다.
//   node scripts/switch-domain.mjs https://twisdom.kr [--write]
// 과거 배포 기록(docs)은 그대로 둔다. Vercel의 NEXT_PUBLIC_SITE_URL도 같은 주소로 바꿔야 한다.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const [target, ...flags] = process.argv.slice(2);
const write = flags.includes("--write");
const current = readFileSync("lib/site.ts", "utf8").match(/DEFAULT_SITE_URL = "([^"]+)"/)?.[1];
let next;
try {
  next = new URL(target);
} catch {
  next = null;
}
if (!current || !next || next.protocol !== "https:" || next.origin !== target) {
  console.error("사용법: node scripts/switch-domain.mjs https://새주소 [--write]");
  process.exit(1);
}
const from = new URL(current).host;
if (from === next.host) {
  console.log("이미 이 주소를 쓰고 있습니다.");
  process.exit(0);
}
// 정규식 안에서는 점 앞에 역슬래시가 붙는다.
const escaped = (host) => host.replaceAll(".", "\\.");
const pairs = [
  [from, next.host],
  [escaped(from), escaped(next.host)],
];
const files = execFileSync(
  "git",
  ["grep", "-l", "-z", "-I", "-F", "-e", from, "-e", escaped(from), "--", ".", ":!docs", ":!scripts/switch-domain.mjs"],
  { encoding: "utf8" },
)
  .split("\0")
  .filter(Boolean);
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const count = pairs.reduce((sum, [old]) => sum + text.split(old).length - 1, 0);
  console.log(`${file} ${count}곳`);
  if (write) writeFileSync(file, pairs.reduce((value, [old, fresh]) => value.replaceAll(old, fresh), text));
}
if (write) {
  // 울릉마블은 파일 지문 목록으로 배포본을 확인하므로 함께 맞춘다.
  const list = "docs/ulleung-marble-files.json";
  let manifest = readFileSync(list, "utf8");
  for (const entry of JSON.parse(manifest)) {
    const path = `public/ulleung-marble/${entry.path}`;
    if (!files.includes(path)) continue;
    const data = Buffer.from(readFileSync(path, "utf8").replaceAll("\r\n", "\n"));
    const fresh = { ...entry, sha256: createHash("sha256").update(data).digest("hex") };
    if ("bytes" in entry) fresh.bytes = data.length;
    if ("size" in entry) fresh.size = data.length;
    manifest = JSON.stringify(
      JSON.parse(manifest).map((item) => (item.path === entry.path ? fresh : item)),
      null,
      2,
    );
  }
  writeFileSync(list, `${manifest.trimEnd()}\n`);
}
console.log(write ? "바꿨습니다. 전체 테스트를 돌리세요." : "미리 보기입니다. 바꾸려면 --write를 붙이세요.");