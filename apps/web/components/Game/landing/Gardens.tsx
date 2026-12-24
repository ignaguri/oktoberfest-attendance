import Image from "next/image";

import { cn } from "@/lib/utils";
import BiergartenImage from "@/public/images/biergarten-rush/garden-biergarten.webp";
import FestzeltImage from "@/public/images/biergarten-rush/garden-festzelt.webp";
import HirschgartenImage from "@/public/images/biergarten-rush/garden-hirschgarten.webp";
import TurmImage from "@/public/images/biergarten-rush/garden-turm.webp";
import WeihnachtsmarktImage from "@/public/images/biergarten-rush/garden-weihnachtsmarkt.webp";

import { SectionHeading } from "./SectionHeading";

const GARDENS = [
  {
    name: "Biergarten",
    text: "The classic, with a brass band marching right through your aisle.",
    image: BiergartenImage,
    isWide: true,
  },
  {
    name: "Chinesischer Turm",
    text: "When the band on the tower plays Ein Prosit, every table orders at once.",
    image: TurmImage,
  },
  {
    name: "Hirschgarten",
    text: "A deer comes out to graze. Walk softly, or it bolts and takes you with it.",
    image: HirschgartenImage,
  },
  {
    name: "Festzelt",
    text: "The festival tent, home of the five-day Wiesn-Woche.",
    image: FestzeltImage,
  },
  {
    name: "Weihnachtsmarkt",
    text: "Glühwein, snow and Nikolaus. Open from late November to early January.",
    image: WeihnachtsmarktImage,
  },
];

export function Gardens() {
  return (
    <section className="pb-16 sm:pb-20">
      <div className="rush-strand" aria-hidden />
      <div className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 xl:px-0">
        <SectionHeading>Five places to work up a sweat</SectionHeading>
        <div className="mt-8 grid gap-x-7 gap-y-10 md:grid-cols-2">
          {GARDENS.map((garden) => (
            <figure key={garden.name} className={cn(garden.isWide && "md:col-span-2")}>
              <Image
                src={garden.image}
                alt=""
                className="border-rush-ink w-full rounded-2xl border-[3px]"
                sizes={
                  garden.isWide
                    ? "(min-width: 1152px) 1088px, 100vw"
                    : "(min-width: 1152px) 530px, (min-width: 768px) 50vw, 100vw"
                }
              />
              <figcaption className="mt-3">
                <h3 className="font-rush text-3xl leading-tight" lang="de">
                  {garden.name}
                </h3>
                <p className="max-w-prose text-lg leading-relaxed">{garden.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
