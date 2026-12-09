# GitHub issue #1

Chris opens this issue on `Chris-Buzz/study-buddy` himself. Copy the title and the body below.

## Title

Score shows NaN when a deck has no cards

## Body

**What happens**

1. Run `npm run dev`.
2. Open http://localhost:3000/quiz.html?deck=week-13 (Week 13: Sorting has no cards yet).
3. The page goes straight to the end of the quiz and shows **Score: NaN%** and "0 of 0 right".

**What should happen**

A deck with no cards should show **Score: 0%**, never NaN. Decks with cards should score exactly as they do now.

**Where to look**

The score is worked out in `src/score.js` and shown by `src/quiz.js`.
