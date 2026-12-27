"use client";

import { I18nextProvider } from "@prostcounter/shared/i18n";
import type { SupportedLanguage } from "@prostcounter/shared/i18n";
import { createContext, useContext, type ReactNode } from "react";

import { instanceFor } from "./instances";

const MarketingLocaleContext = createContext<SupportedLanguage>("en");

/**
 * Pins the marketing subtree to the locale in the URL.
 *
 * Without this, I18nProvider would switch /de to a signed-in user's profile
 * language once the profile loads.
 *
 * The locale comes from the `[lang]` route param rather than the pathname,
 * because next.config.ts rewrites public URLs onto that segment and a
 * rewritten path does not match the browser's during hydration.
 */
export function MarketingLocaleProvider({
  locale,
  children,
}: {
  locale: SupportedLanguage;
  children: ReactNode;
}) {
  return (
    <MarketingLocaleContext.Provider value={locale}>
      <I18nextProvider i18n={instanceFor(locale)}>{children}</I18nextProvider>
    </MarketingLocaleContext.Provider>
  );
}

/**
 * The locale of the marketing page being rendered. Use this instead of reading
 * `i18n.language`, which is process-global and wrong on the server.
 */
export function useMarketingLocale() {
  return useContext(MarketingLocaleContext);
}
