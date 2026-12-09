/** Tests for src/score.js: the percent shown at the end of a quiz. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scorePercent } from '../src/score.js';

test('three of four right is 75', () => {
  assert.equal(scorePercent(3, 4), 75);
});

test('every card right is 100', () => {
  assert.equal(scorePercent(10, 10), 100);
});

test('no card right is 0', () => {
  assert.equal(scorePercent(0, 5), 0);
});

test('two of three right rounds to 67', () => {
  assert.equal(scorePercent(2, 3), 67);
});

test('score is 0 when the deck has no cards', () => {
  assert.equal(scorePercent(0, 0), 0);
});
