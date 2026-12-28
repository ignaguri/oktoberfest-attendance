export type InviteCardAction =
  | { type: "create" }
  | { type: "open_groups" }
  | { type: "show_qr"; groupId: string; groupName: string };

/** Null means unknown. */
interface InviteCardInput {
  isFestivalLive: boolean;
  hasLoggedDay: boolean | null;
  isDismissed: boolean | null;
  /** This festival's groups, newest first */
  groups: { id: string; name: string; memberCount: number }[] | null;
  carryOverCount: number | null;
  invitationCount: number | null;
}

/**
 * What Home suggests to someone who drinks without a crew. Null is nothing,
 * undefined is not known yet.
 */
export function getInviteCardAction({
  isFestivalLive,
  hasLoggedDay,
  isDismissed,
  groups,
  carryOverCount,
  invitationCount,
}: InviteCardInput): InviteCardAction | null | undefined {
  const hasCrew = groups?.some((group) => group.memberCount > 1);
  if (!isFestivalLive || hasLoggedDay === false || isDismissed || hasCrew) {
    return null;
  }
  // Unknown is not "none": don't tell someone with a crew to start one
  if (
    hasLoggedDay === null ||
    isDismissed === null ||
    groups === null ||
    carryOverCount === null ||
    invitationCount === null
  ) {
    return undefined;
  }
  if (groups.length > 0) {
    return { type: "show_qr", groupId: groups[0].id, groupName: groups[0].name };
  }
  if (carryOverCount > 0 || invitationCount > 0) {
    return { type: "open_groups" };
  }
  return { type: "create" };
}
