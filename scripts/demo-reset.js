/**
 * Puts study-buddy back at a workshop demo's starting point.
 *
 *   npm run demo:reset -- 1    Demo 1: no quiz page yet; the agent builds it live from notes/week-12.md.
 *   npm run demo:reset -- 3    Demo 3: the quiz page exists and shows "NaN%" for a deck with no cards.
 *
 * It throws away every uncommitted change, so run it only right before a demo.
 * The full demo steps are in docs/demo-runbook.md on the main branch: git show main:docs/demo-runbook.md
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

/** The top of the repository, one folder up from scripts/. Every git command and file path below runs from here. */
const ROOT_DIR = fileURLToPath(new URL('..', import.meta.url));

/** Each demo's starting point: the git tag that holds it and the local branch the demo runs on. */
const DEMO_STARTS = {
  1: { tag: 'demo1-start', branch: 'demo-1', summary: 'no quiz page yet' },
  3: { tag: 'demo3-start', branch: 'demo-3', summary: 'quiz page with the empty-deck NaN bug' },
};

/** Branches the Demo 3 workflow creates (process/fix-issue.md names them fix/issue-<number>). */
const DEMO_BRANCH_PATTERN = 'fix/*';

/** Runs one git command in the repository and returns what it printed, without the trailing newline. */
function git(...args) {
  return execFileSync('git', args, { cwd: ROOT_DIR, encoding: 'utf8' }).trim();
}

/** Returns the presenter's enabled plugins from ~/.claude/settings.json, each set to false, or {} if there is none. */
function presenterPluginsOff(userClaudeDir) {
  const userSettingsPath = `${userClaudeDir}/settings.json`;
  if (!existsSync(userSettingsPath)) {
    return {};
  }
  // Read the user settings and map every plugin id it lists to false, the value that turns a plugin off
  const enabled = JSON.parse(readFileSync(userSettingsPath, 'utf8')).enabledPlugins ?? {};
  return Object.fromEntries(Object.keys(enabled).map((pluginId) => [pluginId, false]));
}

/** Returns the presenter's own skills from ~/.claude/skills, each set to "off" so the agent cannot pick them. */
function presenterSkillsOff(userClaudeDir) {
  const skillsDir = `${userClaudeDir}/skills`;
  if (!existsSync(skillsDir)) {
    return {};
  }
  // Each skill is a folder or a link to one; list their names (skipping hidden ones such as .trash) and hide each
  // with the skillOverrides setting
  const skillNames = readdirSync(skillsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() || entry.isSymbolicLink())
    .map((entry) => entry.name)
    .filter((name) => !name.startsWith('.'));
  return Object.fromEntries(skillNames.map((name) => [name, 'off']));
}

/**
 * Writes .claude/settings.local.json (ignored by git) so a session started in this folder, from the Claude desktop
 * app or from `claude` in a terminal, sees only this project: it skips the presenter's personal CLAUDE.md, rules,
 * hooks, plugins, skills and claude.ai connectors, turns off auto memory, and asks before edits and other commands.
 */
function writeCleanSessionSettings() {
  // Build the presenter's own instruction paths from the home folder, with forward slashes as Claude Code expects.
  const userClaudeDir = `${homedir().replaceAll('\\', '/')}/.claude`;
  const settings = {
    claudeMdExcludes: [`${userClaudeDir}/CLAUDE.md`, `${userClaudeDir}/rules/**`],
    autoMemoryEnabled: false,
    // Local settings win over user settings, so these switch off what the presenter's own setup would add
    disableAllHooks: true,
    disableClaudeAiConnectors: true,
    enabledPlugins: presenterPluginsOff(userClaudeDir),
    skillOverrides: presenterSkillsOff(userClaudeDir),
    // Commands that change nothing outside this folder run without a prompt; pushing and opening a pull request
    // still ask first, so the presenter approves anything that reaches GitHub.
    permissions: {
      // "default" asks before each edit, so the room sees the approval step even if the presenter uses auto mode
      defaultMode: 'default',
      allow: [
        'Bash(npm test)',
        'Bash(npm test:*)',
        'Bash(git status)',
        'Bash(git diff:*)',
        'Bash(git switch:*)',
        'Bash(git add:*)',
        'Bash(git commit:*)',
        'Bash(gh issue view:*)',
        'PowerShell(npm test)',
        'PowerShell(npm test:*)',
        'PowerShell(git status)',
        'PowerShell(git diff:*)',
        'PowerShell(git switch:*)',
        'PowerShell(git add:*)',
        'PowerShell(git commit:*)',
        'PowerShell(gh issue view:*)',
      ],
    },
  };
  writeFileSync(`${ROOT_DIR}.claude/settings.local.json`, `${JSON.stringify(settings, null, 2)}\n`);
}

/** Resets the repository to the demo named on the command line, then runs the tests to show the start state. */
function resetDemo() {
  // Read the demo number from the command line: `npm run demo:reset -- 3` passes "3".
  const demoNumber = process.argv[2];
  const start = DEMO_STARTS[demoNumber];
  if (start === undefined) {
    console.error('Usage: npm run demo:reset -- 1   or   npm run demo:reset -- 3');
    process.exit(1);
  }

  // Throw away the last run: undo edits to tracked files, then delete new files and folders.
  // `git clean -fd` leaves ignored files alone, so .env and node_modules stay.
  git('reset', '--hard');
  git('clean', '-fd');

  // Move to the demo's branch, created fresh at the tag (-B replaces the branch if an earlier run left it).
  git('checkout', '-B', start.branch, start.tag);

  // Delete the local branches an earlier Demo 3 run created, so the next run can create them again.
  const leftoverBranches = git('branch', '--list', DEMO_BRANCH_PATTERN, '--format=%(refname:short)');
  for (const branchName of leftoverBranches.split('\n').filter((line) => line !== '')) {
    git('branch', '-D', branchName);
  }

  // Pack git's loose internal files into one file. An agent's file listing is sorted newest first and cut off at a
  // limit, so hundreds of fresh files under .git/objects can push the project's own files out of it.
  git('gc', '--quiet');

  // Make sure the dummy .env exists, so the deny rule in .claude/settings.json has a file to protect.
  if (!existsSync(`${ROOT_DIR}.env`)) {
    copyFileSync(`${ROOT_DIR}.env.example`, `${ROOT_DIR}.env`);
  }

  writeCleanSessionSettings();

  // Show the start state: the branch, the tag, and a test run.
  console.log(`Demo ${demoNumber} is ready: branch ${start.branch} at ${start.tag} (${start.summary}).`);
  execFileSync(process.execPath, ['--test'], { cwd: ROOT_DIR, stdio: 'inherit' });
  console.log('Start a new Claude Code session in this folder (desktop app: no worktree), or run: claude');
}

resetDemo();
