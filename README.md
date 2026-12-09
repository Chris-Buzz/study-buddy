# study-buddy

A small web page that turns lecture notes into quiz cards. It is the example project for the workshop
"Agentic Development: From Prompts to Powerful Skills and Workflows" (Monmouth University, 2026-12-09).

- `npm run dev` serves the page at http://localhost:3000.
- `npm test` runs the tests with Node's built-in test runner.
- Plain JavaScript and Node 20 or later. No libraries to install.

| Folder | What is in it |
| --- | --- |
| `notes/` | Lecture notes, one file per week |
| `decks/` | Quiz-card decks made from the notes (format in `decks/README.md`) |
| `src/` | The code the page runs |
| `public/` | The HTML and CSS |
| `tests/` | The tests |
| `data/` | Made-up student records. Not served, never edited by an agent |

## The workshop demos

`npm run demo:reset -- 1` and `npm run demo:reset -- 3` put the repository back at each live demo's starting point
(git tags `demo1-start` and `demo3-start`). They throw away uncommitted changes.

`.env` holds a dummy value copied from `.env.example`. No real secret lives in this repository.
