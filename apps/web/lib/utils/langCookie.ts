const COOKIE_NAME = "lang";
const MAX_AGE = 365 * 24 * 60 * 60; // 1 year

export function setLangCookie(lang: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${COOKIE_NAME}=${encodeURIComponent(lang)};path=/;max-age=${MAX_AGE};SameSite=Lax`;
}
