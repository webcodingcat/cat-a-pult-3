const MAX_WIDTH = 480;
const RATIO = 9 / 16;

/** Largest 9:16 column inside the available area, at most 480 px wide. */
export function fitColumn(
  availWidth: number,
  availHeight: number,
): { width: number; height: number } {
  const width = Math.max(
    0,
    Math.min(MAX_WIDTH, availWidth, availHeight * RATIO),
  );
  return { width, height: width / RATIO };
}
