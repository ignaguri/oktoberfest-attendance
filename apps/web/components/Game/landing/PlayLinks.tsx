import { GAME_URL } from "@prostcounter/shared/game";

import { GAME_ANDROID_URL, GAME_IOS_URL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const BUTTON_CLASS =
  "font-rush border-rush-ink text-rush-ink focus-visible:outline-rush-ink inline-block rounded-2xl border-[3px] px-6 py-3 text-2xl leading-none transition-transform focus-visible:outline-3 focus-visible:outline-offset-3 active:translate-y-0.5";

const STORES = [
  { name: "the App Store", url: GAME_IOS_URL },
  { name: "Google Play", url: GAME_ANDROID_URL },
];

/** The web game, the stores it's in, and the ones it's still coming to. */
export function PlayLinks() {
  const comingTo = STORES.filter((store) => store.url === null).map((store) => store.name);

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <a href={GAME_URL} className={cn(BUTTON_CLASS, "bg-rush-beer hover:bg-rush-beer-light")}>
          Play in your browser
        </a>
        {STORES.map(
          (store) =>
            store.url && (
              <a
                key={store.name}
                href={store.url}
                className={cn(BUTTON_CLASS, "bg-rush-paper hover:bg-white")}
              >
                Get it on {store.name}
              </a>
            ),
        )}
      </div>
      {comingTo.length > 0 && <p className="mt-4">Coming soon to {comingTo.join(" and ")}.</p>}
    </div>
  );
}
