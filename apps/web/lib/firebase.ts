import { initializeApp } from "firebase/app";
import type { MessagePayload, Messaging } from "firebase/messaging";
import { getMessaging, getToken, isSupported, onMessage } from "firebase/messaging";

import { logger } from "@/lib/logger";

// Minimal Firebase config for FCM only
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Never call getMessaging at import time: it throws without service workers
// (e.g. the Google app on iOS) and takes down every page that imports this file.
async function getSupportedMessaging(): Promise<Messaging | null> {
  return (await isSupported()) ? getMessaging(app) : null;
}

/**
 * Get FCM registration token for the current device/browser
 */
export async function getFCMToken(): Promise<string | null> {
  try {
    const messaging = await getSupportedMessaging();
    if (!messaging) {
      logger.debug("Firebase messaging not supported", logger.clientComponent("firebase"));
      return null;
    }

    // Get registration token (Firebase will handle service worker registration)
    const currentToken = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
    });

    if (currentToken) {
      return currentToken;
    } else {
      return null;
    }
  } catch (err) {
    logger.error("Failed to retrieve FCM token", logger.clientComponent("firebase"), err as Error);
    return null;
  }
}

/**
 * Listen for FCM messages when the app is in the foreground
 */
export async function onMessageListener(): Promise<MessagePayload> {
  const messaging = await getSupportedMessaging();

  return new Promise((resolve) => {
    if (!messaging) {
      logger.debug(
        "Firebase messaging not available for onMessage listener",
        logger.clientComponent("firebase"),
      );
      return;
    }

    onMessage(messaging, (payload) => {
      resolve(payload);
    });
  });
}
