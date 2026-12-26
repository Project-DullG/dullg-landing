export const decodeText = (text: string) =>
  text
    .replace(/&nbsp;/g, "\u00a0")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
export const normalizeText = (text: string) => decodeText(text).replace(/\s+/g, " ").trim();
