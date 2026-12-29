"use client";

import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES } from "@prostcounter/shared/i18n";
import { Globe } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback } from "react";

import { applyLanguage } from "@/lib/i18n/applyLanguage";
import { useMarketingLocale } from "@/lib/i18n/MarketingLocaleProvider";

const LOCALE_PATTERN = /^\/(de|es)(\/|$)/;

/**
 * Resolve the localized URL for the current marketing page.
 * Handles: /, /de, /es, /download, /de/download, /blog, /blog/de, /blog/de/slug, etc.
 */
function getLocalizedUrl(pathname: string, newLocale: string): string | null {
  // Blog pages: /blog, /blog/de, /blog/de/slug, /blog/slug
  if (pathname.startsWith("/blog")) {
    const rest = pathname.slice("/blog".length);
    const localeMatch = rest.match(/^\/(de|es)(\/|$)/);
    const contentPath = localeMatch
      ? rest.slice(localeMatch[0].length - (localeMatch[2] === "/" ? 1 : 0))
      : rest;
    return newLocale === "en" ? `/blog${contentPath}` : `/blog/${newLocale}${contentPath}`;
  }

  // Download page: /download, /de/download, /es/download
  if (pathname === "/download" || /^\/(de|es)\/download$/.test(pathname)) {
    return newLocale === "en" ? "/download" : `/${newLocale}/download`;
  }

  // Landing page: /, /de, /es
  if (pathname === "/" || LOCALE_PATTERN.test(pathname)) {
    // Only match bare locale paths (not /de/download which is handled above)
    const localeMatch = pathname.match(/^\/(de|es)$/);
    if (pathname === "/" || localeMatch) {
      return newLocale === "en" ? "/" : `/${newLocale}`;
    }
  }

  return null;
}

export function MarketingLanguageSelector() {
  // The URL decides which language a marketing page is in, so the select follows
  // the route rather than the global i18n state.
  const currentLang = useMarketingLocale();
  const pathname = usePathname();

  const handleChange = useCallback(
    async (e: React.ChangeEvent<HTMLSelectElement>) => {
      const lang = e.target.value;
      // So the choice carries into the app, whose URLs have no language
      await applyLanguage(lang);

      const newUrl = getLocalizedUrl(pathname, lang);
      if (newUrl && newUrl !== pathname) {
        // A full load: the router still holds app pages prefetched in the old language
        window.location.assign(`${newUrl}${window.location.search}`);
      }
    },
    [pathname],
  );

  return (
    <div className="relative inline-flex items-center">
      <Globe size={16} className="pointer-events-none absolute left-2 text-gray-500" />
      <select
        value={currentLang}
        onChange={handleChange}
        className="appearance-none rounded-md border border-gray-200 bg-transparent py-1.5 pr-6 pl-7 text-sm font-medium text-gray-600 transition-colors hover:border-gray-300 hover:text-gray-900 focus:border-yellow-400 focus:outline-none"
        aria-label="Select language"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang} value={lang}>
            {LANGUAGE_NAMES[lang]}
          </option>
        ))}
      </select>
    </div>
  );
}
