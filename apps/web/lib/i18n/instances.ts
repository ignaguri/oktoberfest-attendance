import { i18n, initI18n } from "@prostcounter/shared/i18n";
import type { SupportedLanguage } from "@prostcounter/shared/i18n";
import type { i18n as I18nInstance } from "i18next";

import { toSupportedLanguage } from "@/lib/utils/marketingUrl";

// The browser starts in the language of the HTML it received, never the cookie:
// anything else makes the first render differ from the server's.
initI18n(
  typeof document === "undefined" ? "en" : toSupportedLanguage(document.documentElement.lang),
);

// One instance per locale, created lazily and reused. Cloning per render would
// rebuild the resource store on every request; sharing the global singleton
// instead would mean a language set for one request leaks into another, since
// static prerendering renders every locale in the same process.
const instances = new Map<SupportedLanguage, I18nInstance>();

export function instanceFor(locale: SupportedLanguage): I18nInstance {
  const existing = instances.get(locale);
  if (existing) {
    return existing;
  }

  const created = i18n.cloneInstance({ lng: locale });
  instances.set(locale, created);
  return created;
}
