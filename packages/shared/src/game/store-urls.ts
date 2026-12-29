/**
 * The game's own store pages. Null until the app is out there: setting a URL
 * turns on "Get the app" on that platform. The game's page says "coming soon"
 * while ios or android is null.
 */
export const GAME_STORE_URLS: Record<"ios" | "android" | "mac", string | null> = {
  // iPhone and iPad
  ios: "https://apps.apple.com/app/biergarten-rush/id6851695538",
  android: null,
  mac: null,
};
