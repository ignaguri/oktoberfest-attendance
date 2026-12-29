"use client";

import type { CreateGameConnectCodeInput } from "@prostcounter/shared";
import { Gamepad2 } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/client";

import { signInToConnect } from "./actions";

interface ConnectGameProps {
  /** Null when the game's link is broken or used up */
  request: CreateGameConnectCodeInput | null;
  /** Null when signed out */
  signedInAs: string | null;
  hasFailed?: boolean;
}

export function ConnectGame({ request, signedInAs, hasFailed = false }: ConnectGameProps) {
  const { t } = useTranslation();

  return (
    <div className="card">
      <div className="flex flex-col items-center gap-2 text-center">
        <Gamepad2 className="size-12 text-yellow-500" />
        <h2 className="text-2xl font-semibold">{t("game.connect.title")}</h2>
        <p className="text-gray-600">
          {request ? t("game.connect.body") : t("game.connect.broken")}
        </p>
      </div>

      {request && signedInAs === null && (
        <form action={signInToConnect.bind(null, request)}>
          <Button type="submit" variant="yellow" size="lg">
            {t("game.connect.signIn")}
          </Button>
        </form>
      )}

      {request && signedInAs !== null && (
        // A plain form, answered with a redirect: iOS only opens the game's app
        // from a real navigation, which a server action or fetch isn't.
        <form method="post" action="/api/connect-game" className="flex flex-col items-center gap-3">
          <input type="hidden" name="c" value={request.challenge} />
          <input type="hidden" name="on" value={request.device} />
          <p className="text-sm text-gray-500">
            {t("game.connect.signedInAs", { name: signedInAs })}
          </p>
          {hasFailed && (
            <p role="alert" className="text-sm text-red-600">
              {t("game.connect.failed")}
            </p>
          )}
          <Button type="submit" variant="yellow" size="lg">
            {t("game.connect.connect")}
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/home">{t("game.connect.notNow")}</Link>
          </Button>
        </form>
      )}
    </div>
  );
}
