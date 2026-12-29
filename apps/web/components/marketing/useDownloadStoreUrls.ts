"use client";

import { useSyncExternalStore } from "react";

import { getDownloadCampaign, storeUrls } from "@/lib/constants";

const subscribeToNothing = () => () => {};
const readCampaign = () => getDownloadCampaign(window.location.search);

/** Store links for the campaign in the URL. Read in the browser, so the pages can stay static. */
export function useDownloadStoreUrls() {
  return storeUrls(
    useSyncExternalStore(subscribeToNothing, readCampaign, () => "website" as const),
  );
}
