import { connectGamePath, parseConnectParams } from "@prostcounter/shared/game";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { logger } from "@/lib/logger";
import { reportApiException } from "@/utils/sentry";
import { createClient } from "@/utils/supabase/server";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";
/** Turns the form's POST into a GET of the next page */
const SEE_OTHER = 303;
const CONFLICT = 409;

function isFromOurPage(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  return URL.canParse(origin ?? "") && new URL(origin!).host === request.headers.get("host");
}

/** The yes to "Connect Biergarten Rush?": makes a code and leads back to the game. */
export async function POST(request: NextRequest) {
  if (!isFromOurPage(request)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const goTo = (target: string) =>
    NextResponse.redirect(new URL(target, request.nextUrl.origin), SEE_OTHER);
  const form = await request.formData();
  const connect = parseConnectParams(form.get("c"), form.get("on"));
  if (!connect) {
    return goTo("/connect-game");
  }
  const page = connectGamePath(connect);

  try {
    const supabase = await createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) {
      return goTo(page);
    }

    const response = await fetch(`${request.nextUrl.origin}${API_BASE_URL}/v1/game/connect-codes`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(connect),
    });
    if (response.ok) {
      const { returnUrl } = await response.json();
      return goTo(returnUrl);
    }
    if (response.status === CONFLICT) {
      return goTo(`${page}&error=taken`);
    }
    throw new Error(`Connecting the game answered ${response.status}`);
  } catch (error) {
    reportApiException("connect-game", error as Error);
    logger.error("Failed to connect the game", logger.apiRoute("connect-game"), error as Error);
    return goTo(`${page}&error=failed`);
  }
}
