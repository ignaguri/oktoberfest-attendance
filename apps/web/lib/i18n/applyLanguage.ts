import { changeLanguage } from "@prostcounter/shared/i18n";

import { setLangCookie } from "@/lib/utils/langCookie";

/** Switches the page now, and the cookie so the server renders the next one in it too. */
export async function applyLanguage(language: string) {
  setLangCookie(language);
  await changeLanguage(language);
}
