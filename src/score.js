/**
 * Scoring for the quiz page: turns how many cards were answered right into a percent.
 */

/** Percent means "out of 100", so a fraction from 0 to 1 is multiplied by this. */
const PERCENT_SCALE = 100;

/** Returns the share of cards answered right as a whole-number percent. Called by src/quiz.js when a deck ends. */
export function scorePercent(correct, total) {
  // A deck with no cards has nothing to score; dividing by zero would give NaN, so it scores 0.
  if (total === 0) {
    return 0;
  }

  // Divide right answers by cards seen to get a fraction from 0 to 1.
  const fraction = correct / total;

  // Scale to a percent and round to the nearest whole number: 2 of 3 is 66.7, shown as 67.
  return Math.round(fraction * PERCENT_SCALE);
}
