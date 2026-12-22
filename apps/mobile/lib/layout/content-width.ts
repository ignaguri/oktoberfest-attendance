/**
 * Width of the screen content. Phones in portrait never reach the cap, so it
 * only applies to wide windows such as an open iPhone Duo.
 * Same value as `max-w-content` in tailwind.config.js.
 */
export const MAX_CONTENT_WIDTH = 640;

const MIN_PHOTO_COLUMNS = 3;
// Above the widest three-column photo on a regular phone, so those keep three
const MAX_PHOTO_SIZE = 150;

interface HorizontalLayout {
  windowWidth: number;
  insetLeft: number;
  insetRight: number;
}

export function contentWidth({ windowWidth, insetLeft, insetRight }: HorizontalLayout): number {
  return Math.min(windowWidth - insetLeft - insetRight, MAX_CONTENT_WIDTH);
}

/** Where the centered content column sits in the window. */
export function contentColumn(layout: HorizontalLayout): { width: number; marginLeft: number } {
  const width = contentWidth(layout);
  const spare = layout.windowWidth - layout.insetLeft - layout.insetRight - width;
  return { width, marginLeft: layout.insetLeft + spare / 2 };
}

/** Side of a square photo in a grid that fills `width`, adding columns when there is room. */
export function photoTileSize({ width, gap }: { width: number; gap: number }): number {
  const columns = Math.max(MIN_PHOTO_COLUMNS, Math.ceil((width + gap) / (MAX_PHOTO_SIZE + gap)));
  return (width - gap * (columns - 1)) / columns;
}
