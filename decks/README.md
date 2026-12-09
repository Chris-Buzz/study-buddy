# Decks

Each deck is one JSON file in this folder, named after its notes: `notes/week-12.md` becomes `decks/week-12.json`.

```json
{
  "title": "Week 12: Binary search",
  "notes": "notes/week-12.md",
  "cards": [
    {
      "question": "What does binary search look at first?",
      "answer": "The middle item.",
      "quote": "Binary search looks at the middle item first."
    }
  ]
}
```

- `title`: shown above the cards.
- `notes`: the notes file the cards were written from.
- `cards`: the quiz cards. Each has a `question`, a short `answer`, and a `quote`: the line of the notes that
  answers it, copied word for word.

`src/deck.js` reads and checks this format. `npm test` checks that every quote really appears in its notes.
