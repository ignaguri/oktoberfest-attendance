import { useTranslation } from "@prostcounter/shared/i18n";

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Button, ButtonText } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { openGameStorePage } from "@/lib/game/store";

interface GameAppPromptProps {
  isOpen: boolean;
  /** Either answer: it isn't shown again */
  onAnswer: (answer: "accepted" | "dismissed") => void;
}

/** Tells someone who just played that the game has its own app. */
export function GameAppPrompt({ isOpen, onAnswer }: GameAppPromptProps) {
  const { t } = useTranslation();
  const dismiss = () => onAnswer("dismissed");
  const getApp = () => {
    openGameStorePage();
    onAnswer("accepted");
  };

  return (
    <AlertDialog isOpen={isOpen} onClose={dismiss} size="md">
      <AlertDialogBackdrop />
      <AlertDialogContent>
        <AlertDialogHeader>
          <Heading size="lg">{t("game.appPrompt.title")}</Heading>
        </AlertDialogHeader>
        <AlertDialogBody className="mt-2 mb-4">
          <Text className="text-typography-600">{t("game.appPrompt.body")}</Text>
        </AlertDialogBody>
        <AlertDialogFooter>
          <Button variant="outline" action="secondary" onPress={dismiss}>
            <ButtonText>{t("game.appPrompt.dismiss")}</ButtonText>
          </Button>
          <Button onPress={getApp} accessibilityHint={t("game.getAppHint")}>
            <ButtonText>{t("game.getApp")}</ButtonText>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
