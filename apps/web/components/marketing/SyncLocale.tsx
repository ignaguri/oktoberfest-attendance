"use client";

import { useEffect } from "react";

import { setLangCookie } from "@/lib/utils/langCookie";

/**
 * Remembers the marketing page's language, so that landing on /de and then
 * entering the app keeps you in German.
 *
 * English pages have no language in their URL, so visiting one is not a choice
 * and must not be saved as one. Renders nothing.
 */
export function SyncLocale({ locale }: { locale: string }) {
  useEffect(() => {
    if (locale !== "en") {
      setLangCookie(locale);
    }
  }, [locale]);

  return null;
}
