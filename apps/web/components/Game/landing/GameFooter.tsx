import { CONTACT_EMAIL } from "@prostcounter/shared/constants";
import { Link } from "next-view-transitions";

const LINK_CLASS = "underline underline-offset-4 hover:no-underline";

export function GameFooter() {
  return (
    <footer className="bg-rush-meadow">
      <div className="rush-meadow">
        <div className="rush-fence" aria-hidden />
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-3 px-5 py-8 sm:px-8 xl:px-0">
        <p>
          From the makers of{" "}
          <Link href="/" className={LINK_CLASS} translate="no">
            ProstCounter
          </Link>
          . A game about serving, not drinking.
        </p>
        <a href={`mailto:${CONTACT_EMAIL}`} className={LINK_CLASS}>
          {CONTACT_EMAIL}
        </a>
      </div>
    </footer>
  );
}
