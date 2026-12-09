/**
 * The quiz page: shows a deck one card at a time, flips a card to show its answer,
 * counts the cards answered right and shows the score at the end. Loaded by public/quiz.html.
 */
import { loadDeck } from './deck.js';
import { scorePercent } from './score.js';

/** The deck shown when the address has no "?deck=" part. */
const DEFAULT_DECK = 'week-12';

/** Where the page draws itself: the <main> element in public/quiz.html. */
const root = document.querySelector('#quiz');

/** Makes an element with a class and optional text. Text is set as plain text, never as HTML. */
function element(tagName, className, text = '') {
  const node = document.createElement(tagName);
  node.className = className;
  node.textContent = text;
  return node;
}

/** Shows the card at state.index: the question first, and the answer, quote and buttons once it is flipped. */
function showCard(state) {
  const card = state.deck.cards[state.index];
  root.replaceChildren();

  // The deck title and how far through the deck the student is, counted from 1.
  root.append(element('p', 'quiz-title', state.deck.title));
  root.append(element('p', 'quiz-progress', `Card ${state.index + 1} of ${state.deck.cards.length}`));

  // The card has two faces stacked in the same spot; the "flipped" class turns it over with a CSS 3D rotation.
  const cardButton = element('button', 'card');
  cardButton.type = 'button';
  cardButton.setAttribute('aria-label', 'Flip the card');
  const front = element('div', 'card-face card-front');
  front.append(element('p', 'card-question', card.question), element('p', 'card-hint', 'Click to flip'));
  const back = element('div', 'card-face card-back');
  back.append(element('p', 'card-answer', card.answer), element('blockquote', 'card-quote', card.quote));
  cardButton.append(front, back);
  root.append(cardButton);

  // The two answer buttons: hidden until the card is flipped, so the student answers before seeing it.
  const actions = element('div', 'quiz-actions');
  actions.hidden = true;
  const missedButton = element('button', 'button button-secondary', 'Missed it');
  const gotButton = element('button', 'button button-primary', 'Got it');
  actions.append(missedButton, gotButton);
  root.append(actions);

  // Flipping turns the card over once and reveals the answer buttons.
  cardButton.addEventListener('click', () => {
    cardButton.classList.add('flipped');
    actions.hidden = false;
  });

  // Each answer button records the result and moves on to the next card.
  missedButton.addEventListener('click', () => nextCard(state, false));
  gotButton.addEventListener('click', () => nextCard(state, true));
}

/** Records whether the current card was answered right, then shows the next card or the score. */
function nextCard(state, wasRight) {
  if (wasRight) {
    state.correct += 1;
  }
  state.index += 1;
  showNextOrScore(state);
}

/** Shows the card at state.index, or the score when every card has been seen. */
function showNextOrScore(state) {
  if (state.index < state.deck.cards.length) {
    showCard(state);
  } else {
    showScore(state);
  }
}

/** Shows the end of the quiz: the score as a percent, the count of right answers, and a way to start again. */
function showScore(state) {
  const total = state.deck.cards.length;
  root.replaceChildren();

  root.append(element('p', 'quiz-title', state.deck.title));
  root.append(element('p', 'score', `Score: ${scorePercent(state.correct, total)}%`));
  root.append(element('p', 'score-detail', `${state.correct} of ${total} right`));

  // Starting again resets the count and goes back to the first card of the same deck.
  const againButton = element('button', 'button button-primary', 'Start again');
  againButton.addEventListener('click', () => {
    state.index = 0;
    state.correct = 0;
    showNextOrScore(state);
  });
  root.append(againButton);
}

/** Starts the quiz: reads the deck name from the address, loads that deck and shows its first card. */
async function startQuiz() {
  // Read "?deck=week-12" from the address bar; with no deck named, use the default.
  const deckName = new URLSearchParams(window.location.search).get('deck') ?? DEFAULT_DECK;

  // Load the deck; a missing or broken deck file shows its error instead of a card.
  let deck;
  try {
    deck = await loadDeck(deckName);
  } catch (error) {
    root.replaceChildren(element('p', 'quiz-error', error.message));
    return;
  }

  // The quiz state: the deck, the card being shown (counted from 0) and how many were answered right.
  const state = { deck, index: 0, correct: 0 };
  showNextOrScore(state);
}

startQuiz();
