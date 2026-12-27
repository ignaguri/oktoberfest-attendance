import { describe, expect, it } from "vitest";

import { cleanAnalyticsUrl } from "../analytics-url";

const SITE = "https://www.prostcounter.fun";
const ID = "b9c9014f-c3ea-4271-8943-230c08949062";

describe("cleanAnalyticsUrl", () => {
  it.each([
    // Invite and login tokens
    ["/join-group?token=secret", "/join-group"],
    ["/sign-in?redirect=%2Fjoin-group%3Ftoken%3Dsecret", "/sign-in"],
    ["/home#access_token=secret", "/home"],
    // Share tokens
    ["/w/secret", "/w/[id]"],
    ["/de/w/secret", "/w/[id]"],
    // IDs of people and groups
    [`/user/${ID}`, "/user/[id]"],
    [`/groups/${ID}/gallery`, "/groups/[id]/gallery"],
    // Nothing personal
    ["/de/download", "/download"],
    ["/blog/de/some-post", "/blog/de/some-post"],
  ])("turns %s into %s", (path, expected) => {
    expect(cleanAnalyticsUrl(`${SITE}${path}`)).toBe(`${SITE}${expected}`);
  });
});
