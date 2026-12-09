/**
 * Checks every deck file in decks/: it has the right shape, and every card's quote really is in its notes.
 * This is the last step of process/quiz-cards.md, run as a test so it happens on every `npm test`.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseDeck, quoteAppearsIn } from '../src/deck.js';

/** The top of the repository, one folder up from tests/. Deck "notes" paths are relative to it. */
const ROOT_DIR = fileURLToPath(new URL('..', import.meta.url));

/** The folder that holds the deck files. */
const DECKS_DIR = fileURLToPath(new URL('../decks/', import.meta.url));

// List the deck files: every .json file in decks/. The folder's README.md is skipped.
const deckFiles = readdirSync(DECKS_DIR).filter((fileName) => fileName.endsWith('.json'));

// One test per deck file, so a failure names the deck that broke.
for (const fileName of deckFiles) {
  test(`${fileName}: every quote is really in the notes`, () => {
    // Read and check the deck's shape first; parseDeck throws on a missing field.
    const deck = parseDeck(JSON.parse(readFileSync(DECKS_DIR + fileName, 'utf8')));

    // A deck with no cards has no quotes to check, and its notes may not be written yet.
    if (deck.cards.length === 0) {
      return;
    }

    // Look for each card's quote in the notes, word for word.
    const notesText = readFileSync(ROOT_DIR + deck.notes, 'utf8');
    for (const card of deck.cards) {
      assert.ok(quoteAppearsIn(notesText, card.quote), `Not in ${deck.notes}: "${card.quote}"`);
    }
  });
}
