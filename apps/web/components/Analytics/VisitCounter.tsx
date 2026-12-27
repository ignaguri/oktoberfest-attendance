"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

import { cleanAnalyticsUrl } from "@/lib/analytics-url";

function cleanEvent(event: BeforeSendEvent): BeforeSendEvent {
  return { ...event, url: cleanAnalyticsUrl(event.url) };
}

/** The root layout is a server component and can't pass `beforeSend` itself. */
export function VisitCounter() {
  return <Analytics beforeSend={cleanEvent} />;
}
