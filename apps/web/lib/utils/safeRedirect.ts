const PLACEHOLDER_ORIGIN = "http://localhost";

/**
 * The path, query and hash of a redirect target on our own site, or null when
 * it leads anywhere else. Pass `origin` to accept full URLs to that site too.
 */
export function safeRedirectPath(
  target: string | null | undefined,
  origin: string = PLACEHOLDER_ORIGIN,
): string | null {
  if (!target) {
    return null;
  }

  try {
    const url = new URL(target, origin);
    // "/.//evil.com" and "blob:" URLs match the origin, but their path is not
    // one: it reads "//evil.com" or a full URL
    if (url.origin !== origin || !/^\/(?!\/)/.test(url.pathname)) {
      return null;
    }
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}
