export const MIN_DURATION = 10;
export const MAX_DURATION = 30;
export const DURATION_OPTIONS = Array.from(
  { length: MAX_DURATION - MIN_DURATION + 1 },
  (_, index) => MIN_DURATION + index,
);

// Allow room for original notes plus the exercise, rate and load added by migration.
export const MAX_NOTE_LENGTH = 2000;
