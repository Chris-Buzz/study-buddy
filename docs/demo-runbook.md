# Demo runbook

For the workshop on Wednesday 2026-12-09, 2:45 pm, HH208. Three demos on study-buddy: Demo 1 (slide 17) and Demo 3
(slide 36) run live; Demo 2 (slides 23 to 25) is screenshots and live pages. Each live demo has a backup recording that Chris records
himself the night before.

The reset script checks out a tag, so this file is not in the folder during a demo. Read it on GitHub, or run
`git show main:docs/demo-runbook.md`.

## Tonight, before recording

1. Create the empty repository `Chris-Buzz/study-buddy` on GitHub (public, no README, no licence). Then push main:

   ```powershell
   cd "C:\VS Code Projects\study-buddy"
   git remote add origin https://github.com/Chris-Buzz/study-buddy.git
   git push -u origin main
   ```

   The branches `demo1-dry-run` and `demo3-dry-run` are tonight's rehearsal results. Keep them local.

2. Open issue #1. Its title is "Score shows NaN when a deck has no cards" and its body is `docs/demo-issue.md`:

   ```powershell
   gh issue create --repo Chris-Buzz/study-buddy --title "Score shows NaN when a deck has no cards" --body-file docs/demo-issue.md
   ```

3. Check the tools: `gh auth status` shows you signed in, and `claude --version` runs. Claude Code warned on
   2026-12-08 that its sign-in ends between 2026-12-10 and 2026-12-13, so it holds for the talk; run
   `claude auth login` after it.

4. Set the terminal font to 20 pt or more (Windows Terminal: Settings, your PowerShell profile, Appearance, Font size).

## How the agent is started in every demo

Everything runs in the Claude desktop app's Code tab. The reset and the web page run in the app's Terminal panel,
opened in the study-buddy folder. The agent runs in a new Code session:

1. New session, folder `C:\VS Code Projects\study-buddy`, **no worktree** (the reset and the branches work on this
   folder itself).
2. Model: Opus 5.5. Check that the permission mode under the message box shows the mode that asks before edits
   (not Auto).
3. Start a new session for each demo, after its reset, so it reads the fresh settings and starts with an empty
   conversation.

The reset writes `.claude/settings.local.json`, which the desktop app reads like any session would. It skips your
personal `~/.claude/CLAUDE.md` and `~/.claude/rules/`, turns off auto memory, your hooks, your plugins, your own
skills and the claude.ai connectors, and sets the permission mode to ask before edits, so the room sees only
study-buddy's rules. Checked 2026-12-09: no hooks fired, no connectors, none of your skills listed. Your personal
subagents still show in the agent list; no setting hides them, and neither demo calls them. It allows `npm test` and
local git commands without a prompt; edits, pushing and `gh pr create` still ask you first.

## Demo 1: build the quiz page (slide 17, about 3 minutes)

**Reset:**

```powershell
npm run demo:reset -- 1
```

It ends with "Demo 1 is ready" and 13 passing tests. There is no quiz page yet.

**Type exactly:**

```text
Build the quiz page from notes/week-12.md. Interview me first, one question at a time, then write a short spec before any code.
```

**Answers** (the rehearsal asked these three, in this order; the wording will differ live):

| It asks | Say |
| --- | --- |
| How should a student answer each card? | "A, flip and self-grade." |
| What happens after the last card? Shuffle? | "B, score only. Keep them in order." |
| How many cards? | "A, about ten." |
| Build it as written? | "Looks good. Build it." |

If it shows a pick list instead of asking in text, pick the option that matches the answer above.

**Point at:**

- Claude Code loads `CLAUDE.md` before your first prompt, so that read may not show as a step. In the rehearsal
  it also opened `AGENTS.md`, `decks/README.md` and `.claude/rules/tests.md` in its first 20 seconds, and its spec
  said "Tests (node:test, no new libraries)", which comes straight from the rules file. Say the rules-file line from
  the script at either moment. Typing `/memory` before the prompt also lists the rules file as loaded.
- It writes `decks/week-12.json`, then a test file, then runs `npm test`. Point at the run: in the rehearsal, 28 tests
  passed, including the check that every quote is in the notes.

**Open the page:** in the app's Terminal panel, `npm run dev`, then http://localhost:3000 in the browser. The
rehearsal added a "Start the Week 12 quiz" link on the home page that opens `/quiz.html`. Flip two cards.

**Fallback:** past 3 minutes with no page, switch to the Demo 1 recording. If the recording also fails, stop the
agent (the stop button, or Esc), run `git stash -u; git switch demo1-dry-run; npm run dev` in the Terminal panel and
show the page the rehearsal built.

## Demo 2: same request, no skill and two design skills (slides 23 to 25)

Nothing runs live. The slide shows three screenshots: `deck2/assets/demo2-plain.png`, `deck2/assets/demo2-skill.png`
and `deck2/assets/demo2-impeccable.png` (made with the Impeccable skill) from the
agentic-lecture folder. Slide 24 shows the portfolio examples, and its link at the bottom opens all three live (examples/#portfolio). Slide 25 shows the exact prompts. To show the other pages live,
open https://chris-buzz.github.io/agentic-development/examples/ in a browser tab before the talk and leave it open:
each card links to its live page.

Both pages came from the same sentence, the same model (Claude Opus 5.5) and the same clean session, with every
built-in skill turned off. The only difference was the design skill: Anthropic's `frontend-design` skill (from the
official plugin marketplace), loaded into the second session. The exact commands are in
`C:\VS Code Projects\study-buddy-demo2\prompts.md`.

## Demo 3: issue #1 to a pull request (slide 36, about 5 minutes)

**Reset**, during the slides before it: stop `npm run dev` in the Terminal panel (Ctrl+C), then run

```powershell
npm run demo:reset -- 3
```

and start a new Code session in study-buddy (no worktree). It ends with "Demo 3 is ready" and 18 passing tests.
The quiz page shows "Score: NaN%" at
http://localhost:3000/quiz.html?deck=week-13.

**Show** issue #1 on GitHub for five seconds.

**Type exactly:**

```text
Work on issue 1 by following process/fix-issue.md.
```

**What happens, in order** (from the rehearsal):

1. It reads `process/fix-issue.md`, runs `gh issue view 1`, reads `src/score.js`, `src/quiz.js` and the tests.
2. It posts a plan and stops: one test in `tests/score.test.js` ("score is 0 when the deck has no cards"), a fix in
   `src/score.js` only. Read it out and say "Approved. Go ahead."
3. It creates `fix/issue-1`, then asks to edit `tests/score.test.js`. Choose "Yes, allow all edits during this
   session" once, so the fix does not ask again; it fits the slide before (ask-first while it changes code). It adds
   the test and runs `npm test`: 18 pass, 1 fails with `NaN !== 0`. Point here.
4. It adds three lines to `scorePercent` (return 0 when there are no cards) and runs `npm test`: 19 pass.
5. It starts the `blind-reviewer` subagent with only the issue text and the staged diff. Point here. In the
   rehearsal it found nothing.
6. It commits, then asks to push and to run `gh pr create`. Approve both: these are the two prompts that put
   something on GitHub.
7. Open the pull request link it prints and scroll the diff.

Dry run with push and pull request, 2026-12-09 at 1:35 pm: 22 s to the plan, about 60 s from approval to the pull
request link (pull request #2, closed without merging, branch deleted). Today's live pull request will be #3.

**Fallback:** the moment anything stalls for more than 20 seconds, say "here's the same run from last night" and
switch to the Demo 3 recording.

## Recording the backups tonight

Claude cannot record your screen, so record each demo yourself after a reset, exactly as you will run it tomorrow.

- **Snipping Tool** (best for Demo 3, which moves between the terminal and the browser): open Snipping Tool, switch
  it to video (the camera icon), choose New, drag a box around the whole screen, press Start. Stop with the stop
  button, then save the MP4 if it does not save on its own.
- **Xbox Game Bar** (fine for Demo 1 in the terminal alone): Win+Alt+R starts and stops recording the active window.
  It records only that one window, so the browser part needs a second clip. Clips land in `Videos\Captures`.

After the Demo 3 recording, undo what it put on GitHub, so tomorrow's run can do it again:

1. Close the pull request it opened, without merging, so issue #1 stays open.
2. Delete its branch on GitHub: `git push origin --delete fix/issue-1`.
3. Run `npm run demo:reset -- 3` (it also deletes the local `fix/issue-1`).

Tomorrow's pull request gets the next number; the slide only names issue #1.

## Rehearsal timings (2026-12-08, `claude -p`, Claude Opus 5.5)

| Demo | Agent time | Where it stalled, and what changed |
| --- | --- | --- |
| 1 | 3 min 28 s: 21 s to the first question, 8 to 9 s per answer, 20 s to the spec, 150 s to build | Its first file listing was cut off by hundreds of fresh files in `.git/objects`, so it thought `public/` was missing, overwrote the home page and restored it from git. The reset now runs `git gc` first. `npm test` in PowerShell waited for approval; it is now allowed. |
| 3 | 50 s: 13 s to the plan, 37 s from approval to the commit | `git switch` and `npm test` in PowerShell waited for approval (12 s lost); both are now allowed. Push and the pull request were not rehearsed, because the GitHub repository does not exist yet. |

Demo 1's build alone takes about two and a half minutes, so the 3-minute fallback line is tight. Talk through the
spec while it builds and switch to the recording on time.

## After the talk

Run `npm run demo:reset -- 1` or `git switch main` to leave the demo branches, and close or merge the live pull
request as you like.
