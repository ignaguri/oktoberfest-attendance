import { useRouter } from "expo-router";
import { useCallback } from "react";

import { useSyncRefresh } from "@/lib/database/adapted-hooks";

/** Opens a group that was just created, with its QR code ready to scan. */
export function useOpenNewGroup(): (groupId: string) => void {
  const router = useRouter();
  const { syncAndRefresh } = useSyncRefresh();

  return useCallback(
    (groupId: string) => {
      router.push(`/group-detail/${groupId}?showQr=1`);
      // The group page reads from the API, so the local copy can follow
      void syncAndRefresh();
    },
    [router, syncAndRefresh],
  );
}
