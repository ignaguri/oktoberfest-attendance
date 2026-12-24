import Image from "next/image";

import CarryImage from "@/public/images/biergarten-rush/play-carry.webp";
import ThrowImage from "@/public/images/biergarten-rush/play-throw.webp";

import { PourDemo } from "./PourDemo";
import { SectionHeading } from "./SectionHeading";

const PICTURE_CLASS =
  "border-rush-ink aspect-[900/581] w-full object-cover rounded-2xl border-[3px]";
const PICTURE_SIZES = "(min-width: 1024px) 360px, (min-width: 640px) 576px, 100vw";

const STEPS = [
  {
    title: "Pour",
    text: "Hold the tap and let go in the green. Too early and it's a short pour, too late and it runs over.",
    picture: <PourDemo />,
  },
  {
    title: "Carry",
    text: "Take up to four glasses through the crowd. Mind the spilt beer, the band and the Dackel.",
    picture: (
      <Image
        src={CarryImage}
        alt="The server carries drinks to a table while the Dackel runs past"
        className={PICTURE_CLASS}
        sizes={PICTURE_SIZES}
      />
    ),
  },
  {
    title: "Throw",
    text: "No time to walk? Aim and throw it to the table. It might even arrive full.",
    picture: (
      <Image
        src={ThrowImage}
        alt="A dotted line shows where a thrown Radler will land"
        className={PICTURE_CLASS}
        sizes={PICTURE_SIZES}
      />
    ),
  },
];

export function HowItPlays() {
  return (
    <section className="bg-rush-gravel px-5 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeading>Try the tap, then mind the Dackel</SectionHeading>
        <div className="mx-auto mt-8 grid max-w-xl gap-10 lg:max-w-none lg:grid-cols-3 lg:gap-7">
          {STEPS.map((step) => (
            <div key={step.title}>
              {step.picture}
              <h3 className="font-rush mt-4 text-3xl leading-tight">{step.title}</h3>
              <p className="mt-1 text-lg leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
