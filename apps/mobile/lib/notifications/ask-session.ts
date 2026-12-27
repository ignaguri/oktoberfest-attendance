/**
 * One notification ask per app session, shared by the launch prompt and the
 * contextual ask. A module variable is the session: a cold start resets it.
 */
let isAsked = false;

export function hasAskedThisSession(): boolean {
  return isAsked;
}

export function markAskedThisSession(): void {
  isAsked = true;
}
