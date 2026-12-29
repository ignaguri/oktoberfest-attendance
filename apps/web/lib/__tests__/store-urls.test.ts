import { expect, it } from "vitest";

import { getDownloadCampaign, storeUrls } from "../constants";

it("tags both store links with the campaign", () => {
  expect(storeUrls("invite")).toEqual({
    ios: "https://apps.apple.com/app/apple-store/id6758376527?pt=128467983&ct=invite&mt=8",
    android:
      "https://play.google.com/store/apps/details?id=com.prostcounter.app&referrer=utm_source%3Dprostcounter%26utm_medium%3Dreferral%26utm_campaign%3Dinvite",
  });
});

it("counts downloads from the game's link on their own", () => {
  expect(getDownloadCampaign("?ref=biergarten-rush")).toBe("game");
  expect(getDownloadCampaign("")).toBe("website");
});
