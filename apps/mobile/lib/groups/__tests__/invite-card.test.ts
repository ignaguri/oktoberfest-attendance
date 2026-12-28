import { describe, expect, it } from "vitest";

import { getInviteCardAction } from "../invite-card";

const due = {
  isFestivalLive: true,
  hasLoggedDay: true,
  isDismissed: false,
  groups: [],
  carryOverCount: 0,
  invitationCount: 0,
};

describe("getInviteCardAction", () => {
  it("offers to start a crew when there is none", () => {
    expect(getInviteCardAction(due)).toEqual({ type: "create" });
  });

  it.each([{ carryOverCount: 1 }, { invitationCount: 1 }])("opens Groups for %o", (waiting) => {
    expect(getInviteCardAction({ ...due, ...waiting })).toEqual({ type: "open_groups" });
  });

  it("shows the QR of the newest group when alone in all of them", () => {
    const groups = [
      { id: "new", name: "B", memberCount: 1 },
      { id: "old", name: "A", memberCount: 1 },
    ];

    expect(getInviteCardAction({ ...due, groups })).toEqual({
      type: "show_qr",
      groupId: "new",
      groupName: "B",
    });
  });

  it("prefers the own group over a waiting invitation", () => {
    const groups = [{ id: "own", name: "A", memberCount: 1 }];

    expect(getInviteCardAction({ ...due, groups, invitationCount: 1 })?.type).toBe("show_qr");
  });

  it("shows nothing to someone who shares one of their groups", () => {
    const groups = [
      { id: "a", name: "A", memberCount: 1 },
      { id: "b", name: "B", memberCount: 2 },
    ];

    expect(getInviteCardAction({ ...due, groups })).toBeNull();
  });

  const unknown = {
    hasLoggedDay: null,
    isDismissed: null,
    groups: null,
    carryOverCount: null,
    invitationCount: null,
  };

  it.each([{ isFestivalLive: false }, { hasLoggedDay: false }, { isDismissed: true }])(
    "needs nothing else to rule the card out for %o",
    (change) => {
      expect(getInviteCardAction({ isFestivalLive: true, ...unknown, ...change })).toBeNull();
    },
  );

  it.each([
    { hasLoggedDay: null },
    { isDismissed: null },
    { groups: null },
    { carryOverCount: null },
    { invitationCount: null },
  ])("doesn't know yet for %o", (change) => {
    expect(getInviteCardAction({ ...due, ...change })).toBeUndefined();
  });
});
