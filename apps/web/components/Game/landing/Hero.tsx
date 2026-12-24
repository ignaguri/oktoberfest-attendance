import Image from "next/image";

import CoverImage from "@/public/images/biergarten-rush/cover.webp";

import { PlayLinks } from "./PlayLinks";

export function Hero() {
  return (
    <header className="rush-meadow overflow-hidden">
      <div className="rush-strand" aria-hidden />
      <div className="mx-auto grid max-w-6xl items-center gap-x-10 px-5 sm:px-8 md:grid-cols-[1.1fr_1fr] xl:px-0">
        <div className="pt-6 pb-4 md:pb-16">
          <h1
            className="font-rush rush-outlined text-[clamp(4rem,11vw,8rem)] leading-[0.85]"
            translate="no"
          >
            Biergarten Rush
          </h1>
          <div className="border-rush-ink bg-rush-paper mt-7 max-w-lg rounded-2xl border-[3px] p-5 sm:p-7">
            <p className="font-rush text-3xl leading-tight sm:text-4xl">
              Pour, carry, serve the Maß
            </p>
            <p className="mt-2 mb-6 text-lg leading-relaxed">
              You&apos;re the server in a Munich beer garden, and everyone is thirsty. Get every
              drink to the right table before the guests lose patience.
            </p>
            <PlayLinks />
            <a
              href="#help"
              className="mt-3 inline-block underline underline-offset-4 hover:no-underline"
            >
              Help and privacy
            </a>
          </div>
        </div>
        <Image
          src={CoverImage}
          alt="A server with two full Maß, next to a chestnut tree and a Dackel"
          className="mx-auto w-full max-w-sm md:max-w-none"
          sizes="(min-width: 768px) 45vw, 384px"
          priority
        />
      </div>
      <div className="rush-fence" aria-hidden />
    </header>
  );
}
