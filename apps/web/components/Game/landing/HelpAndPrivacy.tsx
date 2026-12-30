import { CONTACT_EMAIL } from "@prostcounter/shared/constants";
import { Link } from "next-view-transitions";

import { SectionHeading } from "./SectionHeading";

const MAIL_LINK = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Biergarten Rush")}`;
const LINK_CLASS = "text-rush-link underline underline-offset-4 hover:no-underline";
const HEADING_CLASS = "font-rush mb-2 text-3xl leading-tight";

/** The game's support page and privacy policy: its Settings and its store listings point here. */
export function HelpAndPrivacy() {
  return (
    <section id="help" className="px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-2xl space-y-10 leading-relaxed">
        <SectionHeading>Help and privacy</SectionHeading>

        <section>
          <h3 className={HEADING_CLASS}>Help</h3>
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

        <section id="privacy" className="scroll-mt-8">
          <h3 className={HEADING_CLASS}>Privacy in the apps</h3>
          <p>
            <strong>
              The Biergarten Rush apps for iPhone, Android and Mac have no ads, tracking or play
              stats, and you don&apos;t need an account.
            </strong>{" "}
            Playing on your own works without internet and sends us nothing, unless you connect
            ProstCounter.
          </p>
          <p className="mt-4">
            Your scores and settings are saved on your device, and in its own backup if that&apos;s
            switched on. On a phone, deleting the app deletes them too.
          </p>
          <p className="mt-4">
            Games with friends need a connection, and work as described under{" "}
            <a href="#friends" className={LINK_CLASS}>
              Games with friends
            </a>
            .
          </p>
        </section>

        <section id="connect" className="scroll-mt-8">
          <h3 className={HEADING_CLASS}>Connecting ProstCounter</h3>
          <p>
            If you want, you can connect the apps to your ProstCounter account, to keep your scores
            when you change phones. ProstCounter is for adults.
          </p>
          <p className="mt-4">
            Your best score in each mode and garden is then saved to your account, and your groups
            can see your best ones. The app gets your ProstCounter ID, your username and a key for
            your game scores. It can&apos;t see your drinks, photos, groups or email address.
          </p>
          <p className="mt-4">
            ProstCounter also saves which kind of device you connected, and when it was connected
            and last used, until you disconnect it.
          </p>
          <p className="mt-4">
            You can disconnect in the game&apos;s Settings or in your ProstCounter profile. Scores
            saved by then stay there until you delete the account or ask us to delete them. The{" "}
            <Link href="/privacy" className={LINK_CLASS}>
              ProstCounter privacy policy
            </Link>{" "}
            covers them.
          </p>
        </section>

        <section>
          <h3 className={HEADING_CLASS}>Privacy in the web game</h3>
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
        </section>

        <section id="friends" className="scroll-mt-8">
          <h3 className={HEADING_CLASS}>Games with friends</h3>
          <p>
            In the apps and the web game, a small server passes the moves between the players of a
            room. It doesn&apos;t save the moves or keep logs.
          </p>
          <p className="mt-4">
            So that a player who drops out can come back, it keeps each player&apos;s number in the
            room, a random key and the version of the game. It deletes them when the player leaves,
            or about ten minutes after their connection drops.
          </p>
        </section>

        <section>
          <h3 className={HEADING_CLASS}>Playing inside ProstCounter</h3>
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
          <h3 className={HEADING_CLASS}>Companies that run the game</h3>
          <p>
            The web game is hosted by Vercel, and its stats are in a Neon database in Frankfurt.
            Games with friends go through Cloudflare, in the apps too. ProstCounter, which keeps the
            scores of connected apps, is also hosted by Vercel, with its database at Supabase. Like
            any host, they see your IP address when your browser or the app connects.
          </p>
        </section>

        <section>
          <h3 className={HEADING_CLASS}>Your data</h3>
          <p>
            Biergarten Rush is made by ProstCounter, in Germany. For anything about your data,
            including your rights to see it or have it deleted, use the email address above.
          </p>
        </section>

        <p className="text-sm">
          <strong>Last updated:</strong> December 27, 2026
        </p>
      </div>
    </section>
  );
}
