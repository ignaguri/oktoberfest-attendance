import { CONTACT_EMAIL, PROD_URL } from "@prostcounter/shared/constants";
import { GAME_URL } from "@prostcounter/shared/game";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "next-view-transitions";

import { Button } from "@/components/ui/button";
import GameImage from "@/public/images/biergarten-rush.png";

const MAIL_LINK = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Biergarten Rush")}`;
const LINK_CLASS = "text-blue-600 hover:underline";
const HEADING_CLASS = "mb-4 text-2xl font-semibold";

const TITLE = "Biergarten Rush: help and privacy";
const DESCRIPTION =
  "Our waiter game: pour, carry and serve. How to get help, and what the game saves.";
const PAGE_URL = `${PROD_URL}/biergarten-rush`;

export const metadata: Metadata = {
  title: `${TITLE} | ProstCounter`,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PAGE_URL, siteName: "ProstCounter" },
};

/** The game's support and privacy page. Its Settings and its App Store listing link here. */
export default function BiergartenRushPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex flex-col items-center gap-4 text-center">
        <Image src={GameImage} alt="" className="size-32 rounded-2xl" priority />
        <h1 className="text-3xl font-bold" translate="no">
          Biergarten Rush
        </h1>
        <p className="text-lg text-gray-600">
          Our waiter game: pour, carry and serve before your guests lose patience.
        </p>
        <Button asChild variant="yellow" size="lg">
          <a href={GAME_URL}>Play in your browser</a>
        </Button>
      </div>

      <div className="space-y-8 text-left">
        <section>
          <h2 className={HEADING_CLASS}>Help</h2>
          <p>
            Something broken, a question or an idea? Write to{" "}
            <a href={MAIL_LINK} className={LINK_CLASS}>
              {CONTACT_EMAIL}
            </a>
            . If it&apos;s a bug, tell us which phone or browser you use and the version, which is
            at the bottom of the game&apos;s Settings.
          </p>
          <p className="mt-4">
            New to the game? The Tutorial in the menu teaches everything in ten short steps.
          </p>
        </section>

        <section>
          <h2 className={HEADING_CLASS}>Privacy in the iPhone app</h2>
          <p>
            <strong>The Biergarten Rush app collects no data.</strong> It has no account, ads,
            tracking or play stats, and it works without internet.
          </p>
          <p className="mt-4">
            Your scores and settings are saved on your phone only. Deleting the app deletes them.
          </p>
        </section>

        <section>
          <h2 className={HEADING_CLASS}>Privacy in the web game</h2>
          <p>
            Your scores and settings are saved in your browser. The web game also sends anonymous
            play stats, so we can see where the game is too hard or breaks:
          </p>
          <ul className="mt-2 ml-4 list-outside list-disc space-y-2 pl-4">
            <li>When the game is opened or left, and how far you get in the tutorial</li>
            <li>How a day went: mode, difficulty, tips, drinks served and why it ended</li>
            <li>
              Whether you play by keyboard or touch, the rough window size and how smoothly the game
              runs
            </li>
            <li>The name of the site the game is embedded in, if any</li>
            <li>For games with friends: how the match and the connection went</li>
          </ul>
          <p className="mt-4">
            The stats have no names, email addresses or IP addresses. Each visit gets a random ID. A
            second random ID is saved in your browser, to see whether people come back. Turning off{" "}
            <strong>Remember me</strong> in the game&apos;s Settings deletes that one from your
            browser. The stats of each visit are still sent, without it.
          </p>
          <p className="mt-4">
            We use the stats only to improve the game, and don&apos;t sell or share them. They have
            no fixed end date. To have yours deleted, send us the first characters of your ID, which
            Settings shows under Remember me.
          </p>
          <p className="mt-4">
            In games with friends, a small server passes the moves between the players of a room. It
            doesn&apos;t store or log anything about them.
          </p>
        </section>

        <section>
          <h2 className={HEADING_CLASS}>Playing inside ProstCounter</h2>
          <p>
            If you play while signed in to ProstCounter, your best scores are saved to your account
            and your groups can see them. The{" "}
            <Link href="/privacy" className={LINK_CLASS}>
              ProstCounter privacy policy
            </Link>{" "}
            covers those, and your visit to this page.
          </p>
        </section>

        <section>
          <h2 className={HEADING_CLASS}>Companies that run the web game</h2>
          <p>
            It is hosted by Vercel, and its stats are in a Neon database in Frankfurt. Games with
            friends go through Cloudflare. Like any host, they see your IP address when your browser
            connects.
          </p>
        </section>

        <section>
          <h2 className={HEADING_CLASS}>Your data</h2>
          <p>
            Biergarten Rush is made by ProstCounter, in Germany. For anything about your data,
            including your rights to see it or have it deleted, use the email address above.
          </p>
        </section>

        <p className="text-sm text-gray-600">
          <strong>Last updated:</strong> December 24, 2026
        </p>
      </div>
    </div>
  );
}
