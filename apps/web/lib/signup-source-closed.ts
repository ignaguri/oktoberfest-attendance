/** Remembers that a user answered or closed Home's "How did you find us?" card. */

function getClosedKey(userId: string): string {
  return `signupSourceClosed:${userId}`;
}

// Browsers that block storage throw on access

export function isSignupSourceClosed(userId: string): boolean {
  try {
    return localStorage.getItem(getClosedKey(userId)) === "true";
  } catch {
    return false;
  }
}

export function closeSignupSource(userId: string): void {
  try {
    localStorage.setItem(getClosedKey(userId), "true");
  } catch {
    // The card comes back on the next visit
  }
}
