/**
 * study-buddy's development server: serves the web page, its scripts and the decks to the browser.
 * Start it with `npm run dev`. Only three folders can be reached, so .env and data/ are never served.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** The folder this file sits in: the top of the repository. */
const ROOT_DIR = fileURLToPath(new URL('.', import.meta.url));

/** Port 3000, a common choice for a local development server. Change it here if another program already uses it. */
const PORT = 3000;

/** HTTP status codes this server sends: 200 means the file was found, 404 means it was not. */
const STATUS_OK = 200;
const STATUS_NOT_FOUND = 404;

/**
 * Which address prefixes map to which folders, checked from top to bottom.
 * Any address outside these folders gets a 404, which keeps .env and data/students.json private.
 */
const ROUTES = [
  { prefix: '/src/', folder: 'src' },
  { prefix: '/decks/', folder: 'decks' },
  { prefix: '/', folder: 'public' },
];

/** The Content-Type header for each kind of file the page uses, so the browser knows how to read it. */
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

/** Turns an address path such as "/decks/week-12.json" into a file path on disk, or null when it is not allowed. */
function resolveFile(urlPath) {
  // Undo percent-encoding ("%20" becomes a space); a malformed address is simply not found.
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(urlPath);
  } catch {
    return null;
  }

  // Pick the first route whose prefix starts the path; "/" matches everything, so one always matches.
  const route = ROUTES.find((candidate) => decodedPath.startsWith(candidate.prefix));
  const folderPath = resolve(ROOT_DIR, route.folder);

  // A path that ends in "/" means that folder's index.html, the usual rule for web servers.
  let relativePath = decodedPath.slice(route.prefix.length);
  if (relativePath === '' || relativePath.endsWith('/')) {
    relativePath += 'index.html';
  }

  // Block path traversal: after resolving "..", the file must still sit inside the route's folder.
  const filePath = resolve(folderPath, relativePath);
  if (!filePath.startsWith(folderPath + sep)) {
    return null;
  }
  return filePath;
}

/** Answers one browser request with the file it asked for, or a 404. */
async function handleRequest(request, response) {
  // Read the path part of the address; the host name does not matter for a local server.
  const url = new URL(request.url, 'http://localhost');
  const filePath = resolveFile(url.pathname);
  if (filePath === null) {
    response.writeHead(STATUS_NOT_FOUND, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }

  // Send the file with the content type that matches its extension; a missing file is a 404.
  try {
    const body = await readFile(filePath);
    const contentType = CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream';
    response.writeHead(STATUS_OK, { 'Content-Type': contentType });
    response.end(body);
  } catch {
    response.writeHead(STATUS_NOT_FOUND, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end('Not found');
  }
}

/** Builds the server without starting it. Called below by `npm run dev`, and by tests/server.test.js on a free port. */
export function createStudyBuddyServer() {
  return createServer(handleRequest);
}

// Start listening only when this file is run directly (`node server.js`), not when a test imports it.
const isRunDirectly = process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isRunDirectly) {
  createStudyBuddyServer().listen(PORT, () => {
    console.log(`study-buddy is running at http://localhost:${PORT}`);
  });
}
