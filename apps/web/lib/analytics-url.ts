import { screenFromWebPath } from "@prostcounter/shared/analytics";

/** Removes tokens and IDs, so visits can be counted without anything personal in them. */
export function cleanAnalyticsUrl(url: string): string {
  const { origin, pathname } = new URL(url);
  return `${origin}${screenFromWebPath(pathname)}`;
}
