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
 * Keep them few: Apple hides a campaign with fewer than 5 first-time downloads.
 * "game" is everyone who comes from Biergarten Rush.
 */
export function storeUrls(campaign: "website" | "invite" | "game"): {
  ios: string;
  android: string;
} {
  const referrer = encodeURIComponent(
    `utm_source=prostcounter&utm_medium=referral&utm_campaign=${campaign}`,
  );
  return {
    ios: `https://apps.apple.com/app/apple-store/id6758376527?pt=128467983&ct=${campaign}&mt=8`,
    android: `https://play.google.com/store/apps/details?id=com.prostcounter.app&referrer=${referrer}`,
  };
}

export const { ios: IOS_APP_STORE_URL, android: ANDROID_PLAY_STORE_URL } = storeUrls("website");

/** The game's menu links to /download with `?ref=biergarten-rush`. */
const GAME_REF = "biergarten-rush";

export function getDownloadCampaign(search: string): "website" | "game" {
  return new URLSearchParams(search).get("ref") === GAME_REF ? "game" : "website";
}

/** The app's own link scheme, `scheme` in apps/mobile/app.config.ts */
export const APP_URL_SCHEME = "prostcounter";
