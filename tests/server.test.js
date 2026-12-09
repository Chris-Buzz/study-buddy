/** Tests for server.js: it serves the page and the decks, and never the private files. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createStudyBuddyServer } from '../server.js';

/** Port 0 asks the operating system for any free port, so the tests never clash with `npm run dev`. */
const ANY_FREE_PORT = 0;

/** The running test server and its base address, set up once before the tests. */
let server;
let baseUrl;

before(async () => {
  // Start the server on a free port and wait until it is listening.
  server = createStudyBuddyServer();
  await new Promise((resolve) => server.listen(ANY_FREE_PORT, resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => {
  server.close();
});

test('the home page is served as HTML', async () => {
  const response = await fetch(`${baseUrl}/`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
});

test('scripts in src/ are served as JavaScript', async () => {
  const response = await fetch(`${baseUrl}/src/deck.js`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /javascript/);
});

test('.env is never served', async () => {
  const response = await fetch(`${baseUrl}/.env`);
  assert.equal(response.status, 404);
});

test('data/students.json is never served', async () => {
  const response = await fetch(`${baseUrl}/data/students.json`);
  assert.equal(response.status, 404);
});

test('an encoded "../" cannot climb out of a served folder', async () => {
  const response = await fetch(`${baseUrl}/decks/..%2f.env`);
  assert.equal(response.status, 404);
});
