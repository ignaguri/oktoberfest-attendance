export type InviteCardAction =
  | { type: "create" }
  | { type: "open_groups" }
  | { type: "show_qr"; groupId: string; groupName: string };

interface InviteCardInput {
  isFestivalLive: boolean;
  hasLoggedDay: boolean;
  isDismissed: boolean;
  /** This festival's groups, newest first. Null, here and below, means unknown. */
  groups: { id: string; name: string; memberCount: number }[] | null;
  carryOverCount: number | null;
  invitationCount: number | null;
}

/** What Home suggests to someone who drinks without a crew, if anything. */
export function getInviteCardAction({
  isFestivalLive,
  hasLoggedDay,
  isDismissed,
  groups,
  carryOverCount,
  invitationCount,
}: InviteCardInput): InviteCardAction | null {
  if (!isFestivalLive || !hasLoggedDay || isDismissed) {
    return null;
  }
  // Unknown is not "none": don't tell someone with a crew to start one
  if (groups === null || carryOverCount === null || invitationCount === null) {
    return null;
  }
  if (groups.some((group) => group.memberCount > 1)) {
    return null;
  }
  if (groups.length > 0) {
    return { type: "show_qr", groupId: groups[0].id, groupName: groups[0].name };
  }
  if (carryOverCount > 0 || invitationCount > 0) {
    return { type: "open_groups" };
  }
  return { type: "create" };
}
