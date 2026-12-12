// Pin the exact facilitator release, not its name or a marker in the HTML.
// Never parse, render or send an unverified document, including on error.
const bytes = 409937;
const digest = "3c3811d2251e3e938ede771eb767d13beec2083754511c7ce8d282426b3c0c72";

export async function readReviewFile(file: Blob): Promise<string | null> {
  if (file.size !== bytes || !globalThis.crypto?.subtle) return null;
  const source = await file.arrayBuffer();
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", source));
  const hex = Array.from(hash, (n) => n.toString(16).padStart(2, "0")).join("");
  if (digest !== hex) return null;
  return new TextDecoder("utf-8", { fatal: true }).decode(source);
}
