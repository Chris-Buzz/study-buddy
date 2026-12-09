/** Tests for src/deck.js: checking a deck's shape and finding quotes in notes. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDeck, quoteAppearsIn } from '../src/deck.js';

/** A small valid deck that each test copies and changes one thing in. */
const VALID_DECK = {
  title: 'Week 12: Binary search',
  notes: 'notes/week-12.md',
  cards: [
    {
      question: 'What does binary search look at first?',
      answer: 'The middle item.',
      quote: 'Binary search looks at the middle item first.',
    },
  ],
};

test('a valid deck comes back with its title, notes and cards', () => {
  const deck = parseDeck(VALID_DECK);
  assert.equal(deck.title, 'Week 12: Binary search');
  assert.equal(deck.notes, 'notes/week-12.md');
  assert.equal(deck.cards.length, 1);
});

test('a deck with no cards is allowed', () => {
  const deck = parseDeck({ ...VALID_DECK, cards: [] });
  assert.deepEqual(deck.cards, []);
});

test('a deck without a title is rejected', () => {
  assert.throws(() => parseDeck({ ...VALID_DECK, title: '' }), /needs a title/);
});

test('a deck without a cards list is rejected', () => {
  assert.throws(() => parseDeck({ title: 'Week 12', notes: 'notes/week-12.md' }), /"cards" list/);
});

test('a card without a quote is rejected, and the error names the card', () => {
  const cardWithoutQuote = { question: 'Why sort first?', answer: 'So the halves mean something.' };
  assert.throws(() => parseDeck({ ...VALID_DECK, cards: [cardWithoutQuote] }), /Card 1 needs a quote/);
});

test('a quote is found even when the notes wrap it across two lines', () => {
  const notesText = 'Binary search looks at the\nmiddle item first.';
  assert.equal(quoteAppearsIn(notesText, 'Binary search looks at the middle item first.'), true);
});

test('a quote that is not in the notes is not found', () => {
  const notesText = 'Binary search looks at the middle item first.';
  assert.equal(quoteAppearsIn(notesText, 'Binary search looks at the last item first.'), false);
});
