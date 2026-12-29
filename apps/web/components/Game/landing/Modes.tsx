import { SectionHeading } from "./SectionHeading";

const MODES = [
  { name: "Schicht", text: "One two-minute shift, as many tips as you can" },
  { name: "Endlos", text: "Guests keep coming faster until you're closed down" },
  { name: "Wiesn-Woche", text: "Five days in the festival tent, with an upgrade between days" },
  { name: "Training", text: "No strikes, no hazards" },
];

/** Set like the menu on a beer garden table. */
export function Modes() {
  return (
    <section className="bg-rush-gravel px-5 py-16 sm:px-8 sm:py-20">
      <div className="border-rush-ink bg-rush-paper mx-auto max-w-3xl rounded-2xl border-[3px] px-6 py-10 sm:px-12">
        <SectionHeading>On the menu</SectionHeading>
        <dl className="mt-6">
          {MODES.map((mode) => (
            <div
              key={mode.name}
              className="border-rush-ink/30 grid gap-x-6 border-t-2 border-dashed py-4 sm:grid-cols-[11rem_1fr] sm:items-baseline"
            >
              <dt className="font-rush text-3xl leading-tight" lang="de">
                {mode.name}
              </dt>
              <dd className="text-lg leading-relaxed">{mode.text}</dd>
            </div>
          ))}
        </dl>
        <p className="border-rush-ink/30 border-t-2 border-dashed pt-5 text-lg leading-relaxed">
          Four difficulties, from Leicht to Schwer, and a tutorial that teaches you all of it in ten
          short steps. On the house: no ads, no purchases, no account needed.
        </p>
      </div>
    </section>
  );
}
