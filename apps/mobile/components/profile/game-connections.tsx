import { useGameConnections, useRemoveGameConnection } from "@prostcounter/shared/hooks";
import { useTranslation } from "@prostcounter/shared/i18n";
import { formatLocalized } from "@prostcounter/shared/utils";

import { useAlertDialog } from "@/components/ui/alert-dialog";
import { ConfirmAlertDialog } from "@/components/ui/alert-dialog/confirm";
import { Button, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";

/** The game's apps that save to this account; nothing when there are none. */
export function GameConnections() {
  const { t } = useTranslation();
  const { data: connections } = useGameConnections();
  const removeConnection = useRemoveGameConnection();
  const { dialog, showDialog, closeDialog } = useAlertDialog();

  if (!connections?.length) {
    return null;
  }

  const handleRemove = async (id: string) => {
    try {
      await removeConnection.mutateAsync(id);
    } catch {
      showDialog(t("common.status.error"), t("game.connections.removeFailed"));
    }
  };

  return (
    <VStack space="sm" className="mt-4 border-t border-outline-100 pt-4">
      <Text className="font-semibold text-typography-900">{t("game.connections.title")}</Text>
      {connections.map(({ id, device, lastUsedAt }) => (
        <HStack key={id} space="md" className="items-center justify-between">
          <VStack className="flex-1">
            <Text className="text-typography-900">{t(`game.connections.${device}`)}</Text>
            <Text size="sm" className="text-typography-500">
              {t("game.connections.lastUsed", {
                date: formatLocalized(new Date(lastUsedAt), "PP"),
              })}
            </Text>
          </VStack>
          <Button
            variant="outline"
            action="secondary"
            size="sm"
            onPress={() =>
              showDialog(
                t("game.connections.confirmTitle"),
                t("game.connections.confirmBody"),
                "destructive",
                () => handleRemove(id),
              )
            }
            isDisabled={removeConnection.loading}
            accessibilityLabel={`${t("game.connections.remove")}: ${t(`game.connections.${device}`)}`}
          >
            <ButtonText>{t("game.connections.remove")}</ButtonText>
          </Button>
        </HStack>
      ))}
      <ConfirmAlertDialog
        dialog={dialog}
        onClose={closeDialog}
        confirmLabel={t("game.connections.remove")}
      />
    </VStack>
  );
}
