"use client";

import {
  changeLanguage,
  i18n,
  I18nextProvider,
  SUPPORTED_LANGUAGES,
  Trans as TransBase,
  useTranslation as useTranslationBase,
} from "@prostcounter/shared/i18n";
import type { SupportedLanguage } from "@prostcounter/shared/i18n";
import type { TFunction } from "i18next";
import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";

import { useCurrentProfile } from "@/lib/data";
import { detectBrowserLanguage } from "@/lib/utils/detectLanguage";

import { applyLanguage } from "./applyLanguage";
import { instanceFor } from "./instances";

/**
 * I18n Provider for the web app.
 * Renders in the language of the route, which the rewrites pick from the cookie
 * or the browser. Signed-in users then get their profile's language if it differs.
 */
export function I18nProvider({ lang, children }: { lang: SupportedLanguage; children: ReactNode }) {
  const { data: profile } = useCurrentProfile();
  const hasAppliedProfile = useRef(false);

  // Client navigation can move to a route in another language (/de to /sign-in)
  useLayoutEffect(() => {
    if (i18n.language !== lang) {
      void changeLanguage(lang);
    }
  }, [lang]);

  useEffect(() => {
    if (!profile || hasAppliedProfile.current) return;
    hasAppliedProfile.current = true;

    // Even when it already matches: the cookie may be missing, and the next page depends on it
    void applyLanguage(
      profile.preferred_language || detectBrowserLanguage([...SUPPORTED_LANGUAGES]),
    );
  }, [profile]);

  // The browser uses the shared instance so changeLanguage and the date helpers
  // apply to it; on the server that instance is shared between requests.
  const instance = typeof window === "undefined" ? instanceFor(lang) : i18n;

  return <I18nextProvider i18n={instance}>{children}</I18nextProvider>;
}

/**
 * useTranslation hook for client components
 *
 * Usage:
 * const { t } = useTranslation();
 * return <Button>{t('common.buttons.submit')}</Button>;
 */
export function useTranslation() {
  return useTranslationBase();
}

/**
 * Trans component for complex translations with embedded JSX
 */
export { TransBase as Trans };

/**
 * Translate API error codes to localized messages
 */
export function translateError(t: TFunction, code: string, _fallback?: string): string {
  return t(`apiErrors.${code}`);
}
