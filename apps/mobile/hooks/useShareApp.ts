/**
 * Share-the-app hook.
 *
 * Wraps React Native's built-in Share API to open the OS share sheet with a
 * localized invitation message and the download page, which fits any phone.
 * Mirrors the web ShareAppButton text but skips the multi-option dialog —
 * the native share sheet already covers WhatsApp, Messages, Mail, etc.
 */

import { PROD_URL } from "@prostcounter/shared/constants";
import { useTranslation } from "@prostcounter/shared/i18n";
import { useCallback } from "react";
import { Platform, Share } from "react-native";

import { logger } from "@/lib/logger";

export function useShareApp() {
  const { t, i18n } = useTranslation();
  // Not i18n.language: that can be a phone language we have no page for
  const language = i18n.resolvedLanguage ?? "en";
  const languagePath = language === "en" ? "" : `/${language}`;
  const downloadUrl = `${PROD_URL}${languagePath}/download`;

  return useCallback(async () => {
    const message = t("home.shareAppDialog.shareText");
    const title = t("home.shareAppDialog.title");

    // RN's Share.share() ignores `url` on Android — append it to the message there.
    const content =
      Platform.OS === "ios"
        ? { message, url: downloadUrl, title }
        : { message: `${message} ${downloadUrl}`, title };

    try {
      await Share.share(content, { dialogTitle: title });
    } catch (error) {
      logger.error("Failed to open share sheet:", error);
    }
  }, [t, downloadUrl]);
}
