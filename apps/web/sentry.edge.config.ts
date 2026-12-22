// This file configures the initialization of Sentry for edge features (middleware, edge routes, and so on).
// The config you add here will be used whenever one of the edge features is loaded.
// Note that this config is unrelated to the Vercel Edge Runtime and is also required when running locally.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

import { APP_VERSION } from "./lib/version";
import { isSentryEnabled, sentryDataCollection, sentryEnvironment } from "./lib/sentry-options";

Sentry.init({
  enabled: isSentryEnabled,
  dsn: "https://976065906ffaab22c65cb37405653cea@o4507997605527552.ingest.de.sentry.io/4507997611098192",

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 0.1,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,

  release: APP_VERSION,
  dataCollection: sentryDataCollection,
  environment: sentryEnvironment,
});
