/**
 * Remembers that the "Like it?" message after a game was answered. Kept per
 * browser, not per user: the game's own app is installed on the device.
 */

const ANSWERED_KEY = "gameAppPromptAnswered";

// Browsers that block storage throw on access

export function isGameAppPromptAnswered(): boolean {
  try {
    return localStorage.getItem(ANSWERED_KEY) === "true";
  } catch {
    return false;
  }
}

export function saveGameAppPromptAnswered(): void {
  try {
    localStorage.setItem(ANSWERED_KEY, "true");
  } catch {
    // The message comes back after the next game
  }
}
