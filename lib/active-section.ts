// The scroll-spy rule for the case-study nav. Pure, so it is tested without a
// browser.

export type SectionLink = { id: string; label: string };

// Distance from the top of the viewport at which a heading counts as reached.
export const ACTIVE_THRESHOLD = 140;

// `tops` are the headings' distances from the top of the viewport, in page
// order. Returns the index of the last heading at or above the threshold, or 0
// if none is. At the bottom of the page the last section wins, since a short
// final section may never reach the threshold.
export function activeSection(
  tops: readonly number[],
  atBottom: boolean,
  threshold: number = ACTIVE_THRESHOLD,
): number {
  if (atBottom) return Math.max(tops.length - 1, 0);
  let active = 0;
  tops.forEach((top, index) => {
    if (top <= threshold) active = index;
  });
  return active;
}
