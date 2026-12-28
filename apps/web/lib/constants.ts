/**
 * Web-only constants
 * Shared constants are in @prostcounter/shared/constants
 */

import type { SupportedLanguage } from "@prostcounter/shared/i18n";

/**
 * Non-English locales that have their own URL prefix (e.g. /de, /es).
 * Lives here rather than in lib/blog.ts so that proxy.ts can import it without
 * dragging fs/gray-matter/reading-time into the proxy bundle.
 */
export const NON_DEFAULT_LOCALES: SupportedLanguage[] = ["de", "es"];

/**
 * Store links with a campaign, shown in App Store Connect and Play Console.
 * Only two: Apple hides a campaign with fewer than 5 first-time downloads.
 */
export function storeUrls(campaign: "website" | "invite"): { ios: string; android: string } {
  const referrer = encodeURIComponent(
    `utm_source=prostcounter&utm_medium=referral&utm_campaign=${campaign}`,
  );
  return {
    ios: `https://apps.apple.com/app/apple-store/id6758376527?pt=128467983&ct=${campaign}&mt=8`,
    android: `https://play.google.com/store/apps/details?id=com.prostcounter.app&referrer=${referrer}`,
  };
}

export const { ios: IOS_APP_STORE_URL, android: ANDROID_PLAY_STORE_URL } = storeUrls("website");

/** The app's own link scheme, `scheme` in apps/mobile/app.config.ts */
export const APP_URL_SCHEME = "prostcounter";

/** Biergarten Rush in the stores. Null until each app is out: the game's page then says "coming soon". */
export const GAME_IOS_URL: string | null =
  "https://apps.apple.com/app/biergarten-rush/id6851695538";
export const GAME_ANDROID_URL: string | null = null;
