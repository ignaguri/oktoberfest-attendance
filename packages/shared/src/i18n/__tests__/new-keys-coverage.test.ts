import { describe, expect, it } from "vitest";

import { SIGNUP_SOURCES } from "../../analytics/events";
import de from "../locales/de.json";
import en from "../locales/en.json";
import es from "../locales/es.json";

const BUNDLES = { en, de, es } as const;

/**
 * Keys added by the feed-tents and notification-repair work. Scoped to the new
 * keys on purpose: a full parity assertion across every key would fail on
 * pre-existing drift unrelated to this change.
 */
const REQUIRED_KEYS = [
  "activityFeed.atTent",
  "activityFeed.plannedDays",
  "activityFeed.plannedDays_other",
  "activityFeed.plannedDaysWith",
  "activityFeed.plannedDaysWith_other",
  "activityFeed.reservedTent",
  // Web settings screen
  "notificationSettings.dayStart",
  "notificationSettings.description.dayStart",
  // Mobile settings screen — a different namespace, not a duplicate
  "profile.notifications.dayStart",
  "profile.notifications.dayStartDescription",
  // Notification ask after a logged drink
  "notifications.ask.drinkLogged.title",
  "notifications.ask.drinkLogged.body",
  // Web group invite page
  "joinGroup.invite.title",
  "joinGroup.invite.subtitle",
  "joinGroup.invite.continueInBrowser",
  "joinGroup.invite.orInTheApp",
  "joinGroup.invite.openInApp",
  "joinGroup.invite.afterInstall",
  // Creating a group
  "groups.create.defaultName",
  "groups.empty.startCrew",
  // Invite card on Home
  "home.inviteCard.title",
  "home.inviteCard.bodyCreate",
  "home.inviteCard.bodyGroups",
  "home.inviteCard.bodyQr",
  "home.inviteCard.actionCreate",
  "home.inviteCard.actionGroups",
  "home.inviteCard.actionQr",
  "home.inviteCard.dismiss",
  "home.inviteCard.dismissHint",
  // Signup source question on Home
  "home.signupSource.title",
  ...SIGNUP_SOURCES.map((source) => `home.signupSource.options.${source}`),
  "home.signupSource.optionHint",
  "home.signupSource.dismiss",
  "home.signupSource.dismissHint",
  // The game's own app
  "game.getApp",
  "game.getAppHint",
  "game.appPrompt.title",
  "game.appPrompt.body",
  "game.appPrompt.dismiss",
];

function lookup(bundle: object, key: string): unknown {
  return key
    .split(".")
    .reduce<unknown>(
      (node, segment) =>
        node && typeof node === "object" ? (node as Record<string, unknown>)[segment] : undefined,
      bundle,
    );
}

describe("new i18n keys", () => {
  for (const [locale, bundle] of Object.entries(BUNDLES)) {
    for (const key of REQUIRED_KEYS) {
      it(`${locale} defines ${key}`, () => {
        expect(typeof lookup(bundle, key)).toBe("string");
      });
    }
  }
});
