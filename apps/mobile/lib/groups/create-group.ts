import { ErrorCodes } from "@prostcounter/shared/errors";
import { splitFullName } from "@prostcounter/shared/utils";

const MAX_NAME_NUMBER = 10;

interface ProfileNames {
  full_name: string | null;
  username: string | null;
}

/** The name a new crew is called after: first name, else username. */
export function getCrewOwnerName(profile: ProfileNames | null): string | null {
  return splitFullName(profile?.full_name).firstName || profile?.username || null;
}

export function isGroupNameTaken(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === ErrorCodes.GROUP_NAME_TAKEN;
}

interface CreateGroupWithFreeNameInput {
  name: string;
  userId: string | undefined;
  /** Only for a name the user didn't choose; a typed one is never changed. */
  canAddNumber: boolean;
  create: (name: string) => Promise<string>;
  listGroups: () => Promise<{ id: string; name: string; createdBy: string; memberCount: number }[]>;
}

/**
 * Creates the group and returns its id. If the taken name belongs to the user's
 * own empty group, returns that one: a create whose response got lost is
 * retried, and the retry finds the name taken by the first attempt.
 */
export async function createGroupWithFreeName({
  name,
  userId,
  canAddNumber,
  create,
  listGroups,
}: CreateGroupWithFreeNameInput): Promise<string> {
  for (let number = 1; ; number++) {
    const candidate = number === 1 ? name : `${name} ${number}`;
    try {
      return await create(candidate);
    } catch (error) {
      if (!isGroupNameTaken(error)) {
        throw error;
      }

      const ownEmptyGroup = (await listGroups()).find(
        (group) =>
          group.name === candidate && group.createdBy === userId && group.memberCount === 1,
      );
      if (ownEmptyGroup) {
        return ownEmptyGroup.id;
      }
      if (!canAddNumber || number === MAX_NAME_NUMBER) {
        throw error;
      }
    }
  }
}
