import type { IncomingMessage } from "node:http";

import { getPathMatch } from "next/dist/shared/lib/router/utils/path-match";
import {
  matchHas,
  prepareDestination,
} from "next/dist/shared/lib/router/utils/prepare-destination";
import { describe, expect, it } from "vitest";

import { localeRewrites } from "../locale-rewrites";

function rewrite(path: string, { cookie, header }: { cookie?: string; header?: string } = {}) {
  const request = {
    headers: header ? { "accept-language": header } : {},
    cookies: cookie ? { lang: cookie } : {},
  } as unknown as IncomingMessage & { cookies: Record<string, string> };

  for (const { source, has, missing, destination } of localeRewrites) {
    const params = getPathMatch(source, { strict: true })(path);
    const conditions = params && matchHas(request, {}, has, missing);
    if (conditions) {
      return prepareDestination({
        appendParamsToQuery: false,
        destination,
        params: { ...params, ...conditions },
        query: {},
      }).newUrl;
    }
  }
  return undefined;
}

describe("localeRewrites", () => {
  it("prefers the cookie, then the browser's first language", () => {
    const german = "de-DE,de;q=0.9,en;q=0.8";

    expect(rewrite("/sign-in", { cookie: "es", header: german })).toBe("/es/sign-in");
    expect(rewrite("/sign-in", { cookie: "en", header: german })).toBe("/en/sign-in");
    expect(rewrite("/groups/123/location", { header: german })).toBe("/de/groups/123/location");
    expect(rewrite("/sign-in", { header: "en-US,de;q=0.5" })).toBe("/en/sign-in");
    expect(rewrite("/sign-in")).toBe("/en/sign-in");
    // Only whole segments are excluded
    expect(rewrite("/wrapped", { cookie: "de" })).toBe("/de/wrapped");
  });

  it("ignores the cookie on pages whose URL decides the language", () => {
    const expected = {
      "/en": undefined, // what "/" has become by the time these rules run
      "/es": undefined,
      "/es/download": undefined,
      "/api/x": undefined,
      "/download": "/en/download",
      "/download.rsc": "/en/download.rsc", // client navigation on Vercel
      "/blog": "/en/blog",
      "/blog.rsc": "/en/blog.rsc",
      "/blog/tips": "/en/blog/tips",
      "/blog/es": "/es/blog",
      "/blog/es/tips": "/es/blog/tips",
      "/w/abc": "/en/w/abc",
      "/biergarten-rush": "/en/biergarten-rush",
    };
    for (const [path, destination] of Object.entries(expected)) {
      expect(rewrite(path, { cookie: "de" }), path).toBe(destination);
    }
  });
});
