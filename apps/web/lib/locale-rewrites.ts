import type { Rewrite } from "next/dist/lib/load-custom-routes";

import { NON_DEFAULT_LOCALES } from "./constants";

const LOCALES = NON_DEFAULT_LOCALES.join("|");

// Pages whose URL already decides the language: anything prefixed, plus the
// marketing pages and Wrapped share links. The game's page is only written in
// English. The dot: on Vercel, client navigations arrive as /blog.rsc or
// /blog.segments/...
const URL_DECIDES_LANGUAGE = `(?:en|${LOCALES}|blog|download|biergarten-rush)(?:[/.]|$)|w/|api/`;
const APP_PAGE = `/:path((?!${URL_DECIDES_LANGUAGE}).*)`;

/** Maps the public URLs onto app/[lang]/. The first match wins, so order matters. */
export const localeRewrites: Rewrite[] = [
  // Blog carries the locale one level in (/blog/de/slug), so it gets
  // pulled to the front and has to match before the generic case.
  { source: `/blog/:lang(${LOCALES})`, destination: "/:lang/blog" },
  { source: `/blog/:lang(${LOCALES})/:path*`, destination: "/:lang/blog/:path*" },
  // App pages: the `lang` cookie, then the browser's preferred language
  {
    source: APP_PAGE,
    has: [{ type: "cookie", key: "lang", value: `(?<lang>${LOCALES})` }],
    destination: "/:lang/:path",
  },
  {
    source: APP_PAGE,
    has: [{ type: "header", key: "accept-language", value: `(?<lang>${LOCALES})(?:[-,;].*)?` }],
    missing: [{ type: "cookie", key: "lang" }],
    destination: "/:lang/:path",
  },
  // Already-prefixed marketing URLs (/de, /de/download) are their own
  // internal form, so they are left alone and everything else gets /en.
  // /en itself is skipped because "/" was already rewritten to it.
  { source: `/:path((?!en$|(?:${LOCALES})(?:/|$)|api/).*)`, destination: "/en/:path" },
];
