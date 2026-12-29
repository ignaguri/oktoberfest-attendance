"use client";

import { useGameConnections, useRemoveGameConnection } from "@prostcounter/shared/hooks";
import { formatLocalized } from "@prostcounter/shared/utils";
import { useState } from "react";
import { toast } from "sonner";

import ResponsiveDialog from "@/components/ResponsiveDialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/lib/i18n/client";

/** The Biergarten Rush apps that save to this account; nothing when there are none. */
export function GameConnections() {
  const { t } = useTranslation();
  const { data: connections } = useGameConnections();
  const removeConnection = useRemoveGameConnection();
  const [removingId, setRemovingId] = useState<string | null>(null);

  if (!connections?.length) {
    return null;
  }

  const handleRemove = async () => {
    if (!removingId) {
      return;
    }
    setRemovingId(null);
    try {
      await removeConnection.mutateAsync(removingId);
    } catch {
      toast.error(t("game.connections.removeFailed"));
    }
  };

  return (
    <Card className="mx-auto mt-3 w-full max-w-lg px-6 py-4 text-left">
      <h3 className="font-semibold">
        <span translate="no">{t("game.title")}</span>: {t("game.connections.title")}
      </h3>
      <ul className="mt-2 flex flex-col gap-3">
        {connections.map(({ id, device, lastUsedAt }) => (
          <li key={id} className="flex items-center justify-between gap-3">
            <div>
              <p>{t(`game.connections.${device}`)}</p>
              <p className="text-sm text-gray-500">
                {t("game.connections.lastUsed", {
                  date: formatLocalized(new Date(lastUsedAt), "PP"),
                })}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRemovingId(id)}
              disabled={removeConnection.loading}
              aria-label={`${t("game.connections.remove")}: ${t(`game.connections.${device}`)}`}
            >
              {t("game.connections.remove")}
            </Button>
          </li>
        ))}
      </ul>
      <ResponsiveDialog
        open={removingId !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setRemovingId(null);
          }
        }}
        title={t("game.connections.confirmTitle")}
        description={t("game.connections.confirmBody")}
      >
        <div className="flex justify-end gap-3 p-4 md:p-0">
          <Button variant="outline" onClick={() => setRemovingId(null)}>
            {t("common.buttons.cancel")}
          </Button>
          <Button variant="destructive" onClick={handleRemove}>
            {t("game.connections.remove")}
          </Button>
        </div>
      </ResponsiveDialog>
    </Card>
  );
}
