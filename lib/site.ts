const DEFAULT_SITE_URL = "https://twisdom.co.kr";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, "");
