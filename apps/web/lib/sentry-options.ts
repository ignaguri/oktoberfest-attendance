import { isExpectedAuthStatus } from "@prostcounter/shared/errors";

// Sentry 11 collects cookies, bodies, user info and DB queries when
// `dataCollection` is unset. This keeps the Sentry 10 default (sendDefaultPii off).
const SENSITIVE_KEYS = { deny: ["forwarded", "-ip", "remote-", "via", "-user"] };

// Sentry filters ?token= itself, but not inside another URL: the referrer, our
// sign-in redirects, or the page URL ("dl") and referrer ("dr") sent to Google Analytics.
const SENSITIVE_HEADERS = { deny: [...SENSITIVE_KEYS.deny, "referer"] };
const SENSITIVE_URL_PARAMS = {
  deny: [...SENSITIVE_KEYS.deny, "code", "email", "redirect", "next", "dl", "dr"],
};

// Sentry 11 drops the "vercel-" prefix from the default environment on Vercel,
// which would stop matching existing alert rules and dashboards.
const vercelEnv = process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.VERCEL_ENV;
export const sentryEnvironment = `vercel-${vercelEnv}`;

// Local servers, including local production builds, only add noise.
export const isSentryEnabled = Boolean(vercelEnv);

// The Hono integration's default filter reads `error.status`, but our ApiError
// carries `statusCode`, so every 401 was reported as an unhandled error.
export function shouldReportHonoError(error: unknown): boolean {
  const { status, statusCode } = (error ?? {}) as { status?: unknown; statusCode?: unknown };
  const code = typeof statusCode === "number" ? statusCode : status;
  const isRedirect = typeof code === "number" && code >= 300 && code < 400;
  return !isRedirect && !isExpectedAuthStatus(code);
}

export const sentryDataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: SENSITIVE_HEADERS, response: SENSITIVE_HEADERS },
  httpBodies: [],
  urlQueryParams: SENSITIVE_URL_PARAMS,
  genAI: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  graphQL: { document: false, variables: false },
};
