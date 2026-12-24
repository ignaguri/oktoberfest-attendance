import { Andika, Patrick_Hand } from "next/font/google";

import { GameFooter } from "@/components/Game/landing/GameFooter";
import { cn } from "@/lib/utils";

const patrickHand = Patrick_Hand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-patrick-hand",
});
const andika = Andika({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-andika",
});

/** Without ProstCounter's header and downloads: the game is for 13+, the app for 17+. */
export default function GameLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        patrickHand.variable,
        andika.variable,
        "bg-rush-paper font-rush-body text-rush-ink flex min-h-screen flex-col",
      )}
    >
      <main className="flex-1">{children}</main>
      <GameFooter />
    </div>
  );
}
