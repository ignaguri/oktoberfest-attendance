"use client";

import { SIGNUP_SOURCES, type SignupSource } from "@prostcounter/shared/analytics";
import { useTrack } from "@prostcounter/shared/analytics/react";
import type { GroupWithMembers } from "@prostcounter/shared/schemas";
import { cameThroughInvite, isWithinSignupSourceWindow } from "@prostcounter/shared/utils";
import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useTutorial } from "@/contexts/TutorialContext";
import { useAllUserGroups } from "@/lib/data";
import { useTranslation } from "@/lib/i18n/client";
import { closeSignupSource, isSignupSourceClosed } from "@/lib/signup-source-closed";
import { createSupabaseBrowserClient } from "@/utils/supabase/client";

/** Asks new users once how they found the app, unless an invite already tells. */
export function SignupSourceCard() {
  const { t } = useTranslation();
  const track = useTrack();
  const { isTutorialDue } = useTutorial();

  // The new user who can still be asked; until that is known the card stays hidden
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    let isCancelled = false;
    createSupabaseBrowserClient()
      .auth.getSession()
      .then(({ data: { session } }) => {
        const user = session?.user;
        if (
          !isCancelled &&
          user &&
          isWithinSignupSourceWindow(user.created_at, new Date()) &&
          !isSignupSourceClosed(user.id)
        ) {
          setUserId(user.id);
        }
      });
    return () => {
      isCancelled = true;
    };
  }, []);

  const isStillPossible = userId !== null && !isTutorialDue;
  const { data } = useAllUserGroups(isStillPossible);
  const groups = data as GroupWithMembers[] | null;

  if (!isStillPossible || cameThroughInvite(userId, groups) !== false) {
    return null;
  }

  const close = () => {
    closeSignupSource(userId);
    setUserId(null);
  };

  const handleAnswer = (source: SignupSource) => {
    track("signup_source", { source });
    close();
  };

  const handleDismiss = () => {
    track("prompt_answered", { prompt: "signup_source", answer: "dismissed" });
    close();
  };

  return (
    <Card className="w-full gap-3 p-4 text-left">
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold">{t("home.signupSource.title")}</p>
        <Button
          variant="ghost"
          size="icon"
          className="-my-2 -mr-2 shrink-0"
          onClick={handleDismiss}
          aria-label={t("home.signupSource.dismiss")}
        >
          <X className="size-4" />
        </Button>
      </div>
      <div className="flex flex-wrap gap-2">
        {SIGNUP_SOURCES.map((source) => (
          <Button
            key={source}
            variant="outline"
            className="rounded-full"
            onClick={() => handleAnswer(source)}
          >
            {t(`home.signupSource.options.${source}`)}
          </Button>
        ))}
      </div>
    </Card>
  );
}
