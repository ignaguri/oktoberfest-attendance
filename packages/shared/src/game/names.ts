import type { GameBests, GameBoard } from "../schemas/game.schema";

const CENTS_PER_EURO = 100;

/** German in every language, like in the game. */
export const GAME_BOARD_NAMES: Record<GameBoard, string> = {
  schicht: "Schicht",
  endlos: "Endlos",
  woche: "Wiesn-Woche",
};

const GARDEN_NAMES: Record<string, string> = {
  biergarten: "Biergarten",
  turm: "Chinesischer Turm",
  hirschgarten: "Hirschgarten",
};

/**
 * Null when there is no name to show: a garden newer than this app, or the
 * Wiesn-Woche, which has no choice of garden but reports "biergarten".
 */
export function gardenName(board: GameBoard, gardenId: string): string | null {
  if (board === "woche") {
    return null;
  }
  return GARDEN_NAMES[gardenId] ?? null;
}

/** Points are euro cents: 968 is €9.68 in English. */
export function formatGamePoints(points: number, locale: string): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(
    points / CENTS_PER_EURO,
  );
}

/** The player's highest score on any board; null if they haven't played. */
export function highestScore(bests: GameBests): number | null {
  const points = Object.values(bests).map((best) => best.points);
  return points.length > 0 ? Math.max(...points) : null;
}
