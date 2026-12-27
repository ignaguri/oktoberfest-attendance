import { i18n, initI18n } from "@prostcounter/shared/i18n/core";

import { toSupportedLanguage } from "@/lib/utils/marketingUrl";

// Initialize i18n for server
initI18n();

/**
 * Get translation function for server components
 *
 * @example
 * ```tsx
 * export default async function Page({ params }) {
 *   const t = getTranslations((await params).lang);
 *   return <h1>{t('groups.pageTitle')}</h1>;
 * }
 * ```
 */
export function getTranslations(lang: string) {
  return i18n.getFixedT(toSupportedLanguage(lang));
}

/**
 * Get translation function for generateMetadata
 *
 * @example
 * ```tsx
 * export async function generateMetadata() {
 *   const t = await getServerTranslations();
 *   return { title: t('groups.pageTitle') };
 * }
 * ```
 */
export async function getServerTranslations() {
  return i18n.getFixedT("en");
}
