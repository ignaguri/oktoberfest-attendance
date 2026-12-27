import { ErrorCodes } from "@prostcounter/shared/errors";

import { ApiError } from "@/lib/api-client";

/** Removed from the group, or it was deleted: a cached copy must not stay on screen. */
export function hasLostGroupAccess(error: Error | null): boolean {
  return (
    error instanceof ApiError &&
    (error.code === ErrorCodes.NOT_GROUP_MEMBER || error.code === ErrorCodes.GROUP_NOT_FOUND)
  );
}
