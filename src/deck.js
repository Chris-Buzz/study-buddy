/**
 * Decks: reading and checking the quiz-card files in decks/.
 * The format is described in decks/README.md. The quiz page loads decks through loadDeck;
 * the tests use parseDeck and quoteAppearsIn directly.
 */

/** The text fields every card must have. Each must be a non-empty string. */
const CARD_FIELDS = ['question', 'answer', 'quote'];

/** Returns true when value is a string with at least one character that is not a space. */
function isFilledText(value) {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * Checks a deck that was read from JSON and returns it as { title, notes, cards }.
 * Throws an Error that names the first problem it finds. Called by loadDeck and by tests/decks.test.js.
 */
export function parseDeck(data) {
  // The deck needs a title (shown above the cards) and the path of the notes it was written from.
  if (!isFilledText(data?.title)) {
    throw new Error('A deck needs a title.');
  }
  if (!isFilledText(data.notes)) {
    throw new Error('A deck needs the path of its notes, such as "notes/week-12.md".');
  }

  // The cards must be a list; an empty list is allowed for a deck whose notes are not turned into cards yet.
  if (!Array.isArray(data.cards)) {
    throw new Error('A deck needs a "cards" list.');
  }

  // Every card needs all three text fields; the error counts cards from 1 so it matches what a person sees.
  data.cards.forEach((card, index) => {
    for (const field of CARD_FIELDS) {
      if (!isFilledText(card?.[field])) {
        throw new Error(`Card ${index + 1} needs a ${field}.`);
      }
    }
  });

  return { title: data.title, notes: data.notes, cards: data.cards };
}

/**
 * Returns true when quote appears word for word in notesText.
 * Runs of spaces and line breaks count as one space, because notes wrap lines where a quote does not.
 * Called by tests/decks.test.js to check that no card makes up its answer.
 */
export function quoteAppearsIn(notesText, quote) {
  // Collapse every run of whitespace (spaces, tabs, line breaks) to a single space on both sides, then search.
  const flatNotes = notesText.replace(/\s+/g, ' ');
  const flatQuote = quote.replace(/\s+/g, ' ').trim();
  return flatNotes.includes(flatQuote);
}

/** Fetches decks/<name>.json from the dev server and checks it with parseDeck. Used by the browser page. */
export async function loadDeck(name) {
  // Ask the server for the deck file; server.js serves the decks/ folder at /decks/.
  const response = await fetch(`/decks/${encodeURIComponent(name)}.json`);
  if (!response.ok) {
    throw new Error(`There is no deck named "${name}".`);
  }

  // Read the JSON body and check its shape before any card is shown.
  const data = await response.json();
  return parseDeck(data);
}
