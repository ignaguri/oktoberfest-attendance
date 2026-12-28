"use client";

import { Beer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDevicePlatform } from "@/hooks/use-device-platform";
import { APP_URL_SCHEME, storeUrls } from "@/lib/constants";
import { useTranslation } from "@/lib/i18n/client";

import { continueInBrowser } from "./actions";

const INVITE_STORE_URLS = storeUrls("invite");

const STORES = {
  ios: { url: INVITE_STORE_URLS.ios, labelKey: "installBanner.ios.cta" },
  android: { url: INVITE_STORE_URLS.android, labelKey: "installBanner.android.cta" },
} as const;

function StoreButton({ store }: { store: keyof typeof STORES }) {
  const { t } = useTranslation();
  const { url, labelKey } = STORES[store];

  return (
    <Button variant="outline" asChild className="flex-1">
      {/* New tab, so the invite is still open to come back to */}
      <a href={url} target="_blank" rel="noopener noreferrer">
        {t(labelKey)}
      </a>
    </Button>
  );
}

export function InvitePage({ token }: { token: string }) {
  const { t } = useTranslation();
  const { os } = useDevicePlatform();
  const isPhone = os === "ios" || os === "android";

  return (
    <div className="card">
      <div className="flex flex-col items-center gap-2 text-center">
        <Beer className="size-12 text-yellow-500" />
        <h2 className="text-2xl font-semibold">{t("joinGroup.invite.title")}</h2>
        <p className="text-gray-600">{t("joinGroup.invite.subtitle")}</p>
      </div>

      <form action={continueInBrowser.bind(null, token)}>
        <Button type="submit" variant="yellow" size="lg">
          {t("joinGroup.invite.continueInBrowser")}
        </Button>
      </form>

      {os !== "unknown" && (
        <>
          <div className="flex w-full items-center gap-4">
            <div className="h-px flex-1 bg-gray-300" />
            <span className="text-sm text-gray-500">{t("joinGroup.invite.orInTheApp")}</span>
            <div className="h-px flex-1 bg-gray-300" />
          </div>

          {isPhone ? (
            <div className="flex flex-col items-center gap-4">
              <ol className="flex flex-col gap-3">
                <li className="flex items-center gap-3">
                  <span className="w-4 text-gray-500">1.</span>
                  <StoreButton store={os} />
                </li>
                <li className="flex items-center gap-3">
                  <span className="w-4 text-gray-500">2.</span>
                  <Button variant="outline" asChild className="flex-1">
                    {/* Custom scheme: iOS keeps an https link to this domain in the browser */}
                    <a href={`${APP_URL_SCHEME}://join-group/${encodeURIComponent(token)}`}>
                      {t("joinGroup.invite.openInApp")}
                    </a>
                  </Button>
                </li>
              </ol>
              <p className="text-center text-sm text-gray-500">
                {t("joinGroup.invite.afterInstall")}
              </p>
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-3">
              <StoreButton store="ios" />
              <StoreButton store="android" />
            </div>
          )}
        </>
      )}
    </div>
  );
}
