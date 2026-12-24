"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const FILL_MS = 1900; // from empty to the brim
const GREEN_FROM = 0.84;
const GREEN_TO = 0.95;
const OVERFLOW_AT = 1.06;

// The game's sheet of glasses: thirteen fill levels, then one with a good head, one too low and one overflowing.
const SHEET_CELLS = 16;
const LAST_FILL_CELL = 12;
const PERFECT_CELL = 13;
const OVERFLOW_CELL = 15;

const RESULTS = {
  perfect: { text: "Perfect!", hint: "That one gets the full tip." },
  short: { text: "Short pour", hint: "Hold it a little longer." },
  full: { text: "Too full!", hint: "Let go a little earlier." },
  overflow: { text: "Overflow!", hint: "Let go a little earlier." },
} as const;
type Result = keyof typeof RESULTS;

function judge(fill: number): Result {
  if (fill >= OVERFLOW_AT) {
    return "overflow";
  }
  if (fill > GREEN_TO) {
    return "full";
  }
  return fill >= GREEN_FROM ? "perfect" : "short";
}

function glassCell(fill: number, result: Result | null) {
  if (result === "perfect") {
    return PERFECT_CELL;
  }
  if (result === "overflow") {
    return OVERFLOW_CELL;
  }
  return Math.min(LAST_FILL_CELL, Math.floor(fill * (LAST_FILL_CELL + 1)));
}

/** The game's pour to try on the page: hold, and let go in the green. */
export function PourDemo() {
  const [fill, setFill] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const startedAt = useRef<number | null>(null);
  const frameId = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frameId.current), []);

  const fillNow = () => (performance.now() - (startedAt.current ?? 0)) / FILL_MS;

  const stop = () => {
    if (startedAt.current === null) {
      return;
    }
    const finalFill = Math.min(fillNow(), OVERFLOW_AT);
    startedAt.current = null;
    cancelAnimationFrame(frameId.current);
    setFill(finalFill);
    setResult(judge(finalFill));
  };

  const pour = () => {
    const nextFill = fillNow();
    if (nextFill >= OVERFLOW_AT) {
      stop();
      return;
    }
    setFill(nextFill);
    frameId.current = requestAnimationFrame(pour);
  };

  const start = () => {
    if (startedAt.current !== null) {
      return;
    }
    startedAt.current = performance.now();
    setResult(null);
    pour();
  };

  const isPourKey = (event: React.KeyboardEvent) => event.key === " " || event.key === "Enter";

  return (
    <div className="border-rush-ink bg-rush-paper flex aspect-[900/581] w-full items-center justify-center gap-3 rounded-2xl border-[3px] px-4">
      <div
        className="border-rush-ink relative h-4/5 w-7 shrink-0 overflow-hidden rounded-lg border-[3px] bg-white"
        aria-hidden
      >
        <div
          className="bg-rush-green absolute inset-x-0"
          style={{ bottom: `${GREEN_FROM * 100}%`, height: `${(GREEN_TO - GREEN_FROM) * 100}%` }}
        />
        <div
          className="bg-rush-beer absolute inset-x-0 bottom-0 opacity-90"
          style={{ height: `${Math.min(fill, 1) * 100}%` }}
        />
      </div>
      <div
        className="aspect-[126/160] h-3/5 shrink-0"
        style={{
          backgroundImage: "url(/images/biergarten-rush/mass.webp)",
          backgroundSize: `${SHEET_CELLS * 100}% 100%`,
          backgroundPosition: `${(glassCell(fill, result) / (SHEET_CELLS - 1)) * 100}% 0`,
        }}
        aria-hidden
      />
      <div className="w-32 shrink-0">
        <button
          type="button"
          className={cn(
            "font-rush border-rush-ink focus-visible:outline-rush-ink w-full cursor-pointer touch-none rounded-2xl border-[3px] py-3 text-2xl leading-none select-none focus-visible:outline-3 focus-visible:outline-offset-3",
            "bg-rush-beer hover:bg-rush-beer-light active:translate-y-0.5",
          )}
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            start();
          }}
          onPointerUp={stop}
          onPointerCancel={stop}
          onContextMenu={(event) => event.preventDefault()}
          onKeyDown={(event) => {
            if (isPourKey(event)) {
              event.preventDefault();
              // A held key repeats, and after an overflow that would start the next pour.
              if (!event.repeat) {
                start();
              }
            }
          }}
          onKeyUp={(event) => {
            if (isPourKey(event)) {
              event.preventDefault();
              stop();
            }
          }}
          onClick={(event) => {
            // Screen readers and voice control only click: once to start, once more to stop.
            if (event.detail !== 0) {
              return;
            }
            if (startedAt.current === null) {
              start();
            } else {
              stop();
            }
          }}
          onBlur={stop}
        >
          Hold to pour
        </button>
        <output className="mt-3 block h-16 text-sm leading-snug">
          {result ? (
            <>
              <strong className="font-rush block text-2xl leading-tight font-normal">
                {RESULTS[result].text}
              </strong>
              {RESULTS[result].hint}
            </>
          ) : (
            "Let go in the green."
          )}
        </output>
      </div>
    </div>
  );
}
