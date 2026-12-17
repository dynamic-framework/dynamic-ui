#!/usr/bin/env node
/**
 * preflight.mjs
 *
 * Checks that this machine is ready to work in the repository, in order, and
 * stops at the first failure with a "Fix:" line. It installs nothing, reads no
 * secrets and writes nothing.
 *
 * Run it from the repository root:
 *   node scripts/preflight.mjs [--environment <file>] [--browser]
 *
 * --environment  Local environment file. Default:
 *                development/local-environment.md (copy it from
 *                development/local-environment.example.md). From a worktree,
 *                point to the file in the main checkout.
 * --browser      Also check the Chromium build of the pinned Playwright
 *                version, needed by `npm run axe:browser`.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const ROOT = process.cwd();
const EXAMPLE = 'development/local-environment.example.md';
const DEFAULT_ENVIRONMENT = 'development/local-environment.md';
const REQUIRED = ['DYNAMIC_REPORTS_DIR'];
const OPTIONAL = ['DYNAMIC_CONSUMER_APP', 'DYNAMIC_TEMPLATES_DIR'];

class CheckFailure extends Error {
  constructor(message, fix) {
    super(message);
    this.fix = fix;
  }
}

function parseArgs(argv) {
  const args = { environment: DEFAULT_ENVIRONMENT, browser: false };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--browser') {
      args.browser = true;
    } else if (argv[i] === '--environment') {
      args.environment = argv[i + 1];
      i += 1;
      if (!args.environment) {
        throw new CheckFailure('--environment needs a path.', 'node scripts/preflight.mjs --environment <file>');
      }
    } else {
      throw new CheckFailure(`Unknown argument: ${argv[i]}`, 'node scripts/preflight.mjs [--environment <file>] [--browser]');
    }
  }
  return args;
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  return { status: result.error ? null : result.status, stdout: (result.stdout ?? '').trim() };
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Reads KEY=VALUE lines from the first ```env block of the environment file. */
function parseEnvironment(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const block = text.match(/```env\n([\s\S]*?)```/);
  if (!block) {
    throw new CheckFailure(`${file} has no \`\`\`env block.`, `Copy ${EXAMPLE} again and fill in its values.`);
  }
  const values = {};
  block[1].split('\n').forEach((line) => {
    const match = line.match(/^\s*([A-Z0-9_]+)=(.*)$/);
    if (match) values[match[1]] = match[2].trim();
  });
  return values;
}

function expandHome(value) {
  return value.startsWith('~/') ? path.join(process.env.HOME ?? '', value.slice(2)) : value;
}

function checkEnvironment(args) {
  const file = path.resolve(ROOT, args.environment);
  if (!fs.existsSync(file)) {
    throw new CheckFailure(`${file} does not exist.`, `cp ${EXAMPLE} ${DEFAULT_ENVIRONMENT} and replace every <placeholder>.`);
  }
  const values = parseEnvironment(file);
  const placeholders = Object.entries(values).filter(([, value]) => /<[^>]*>/.test(value)).map(([key]) => key);
  if (placeholders.length > 0) {
    throw new CheckFailure(`${file} still has placeholders: ${placeholders.join(', ')}.`, 'Replace each <placeholder> with a value, or leave an optional value empty.');
  }
  const missing = REQUIRED.filter((key) => !values[key]);
  if (missing.length > 0) {
    throw new CheckFailure(`${file} has no value for ${missing.join(', ')}.`, `Set ${missing.join(', ')} as ${EXAMPLE} shows.`);
  }
  return { file, values };
}

function checkNode() {
  const nvmrc = path.join(ROOT, '.nvmrc');
  const wanted = fs.readFileSync(nvmrc, 'utf8').trim().replace(/^v/, '').split('.')[0];
  const current = process.versions.node.split('.')[0];
  if (wanted !== current) {
    throw new CheckFailure(`Node ${process.versions.node} is running; .nvmrc asks for ${wanted}.`, `Switch to Node ${wanted} (for example \`nvm use\`).`);
  }
  return `Node ${process.versions.node}`;
}

function checkDependencies() {
  if (!fs.existsSync(path.join(ROOT, 'node_modules'))) {
    throw new CheckFailure('Dependencies are not installed.', 'npm ci');
  }
  // Read each package from disk: npm's own record of the install can outlive
  // a deleted or modified package directory.
  const lock = readJson(path.join(ROOT, 'package-lock.json')).packages ?? {};
  let installed = 0;
  const differ = Object.keys(lock).filter((key) => {
    if (!key || lock[key].link) return false;
    const pkg = path.join(ROOT, key, 'package.json');
    if (!fs.existsSync(pkg)) return !lock[key].optional && !lock[key].devOptional;
    installed += 1;
    try {
      return readJson(pkg).version !== lock[key].version;
    } catch {
      return true; // An unreadable manifest is a broken install.
    }
  });
  if (differ.length > 0) {
    const first = differ[0];
    throw new CheckFailure(`Installed dependencies differ from package-lock.json (${differ.length}, first: ${first}).`, 'npm ci');
  }
  return `${installed} installed packages match package-lock.json`;
}

function checkHooks() {
  const { status, stdout } = run('git', ['config', 'core.hooksPath']);
  const dir = path.join(ROOT, '.husky/_');
  // Git runs the generated wrappers, which load the shared helper `h`.
  const executable = (file) => {
    try {
      fs.accessSync(file, fs.constants.X_OK);
      return true;
    } catch {
      return false;
    }
  };
  const wrappers = ['pre-commit', 'commit-msg'].map((name) => path.join(dir, name));
  const ready = status === 0 && stdout === '.husky/_'
    && fs.existsSync(path.join(dir, 'h'))
    && wrappers.every((file) => fs.existsSync(file) && executable(file));
  if (!ready) {
    throw new CheckFailure('The git hooks are not installed.', 'npm ci (its prepare script runs husky).');
  }
  return 'husky hooks installed';
}

function repositorySlug() {
  const url = readJson(path.join(ROOT, 'package.json')).repository?.url ?? '';
  const match = url.match(/github\.com[/:]([^/]+\/[^/.]+)/);
  return match ? match[1] : null;
}

function checkGh() {
  const slug = repositorySlug();
  const { status } = run('gh', ['api', `repos/${slug}`, '--jq', '.full_name']);
  if (status === null) {
    throw new CheckFailure('The GitHub CLI (gh) is not installed.', 'Install gh from https://cli.github.com and run `gh auth login`.');
  }
  if (status !== 0) {
    throw new CheckFailure(`gh cannot read ${slug}.`, 'gh auth login (or gh auth refresh -s repo).');
  }
  return `gh can read ${slug}`;
}

function checkReports(values) {
  const dir = path.resolve(ROOT, expandHome(values.DYNAMIC_REPORTS_DIR));
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    throw new CheckFailure(`The reports folder ${dir} does not exist.`, `mkdir -p "${dir}"`);
  }
  // Compare real paths: the working directory may be reached through a symlink.
  const relative = path.relative(fs.realpathSync(ROOT), fs.realpathSync(dir));
  const outside = relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative);
  const inside = !outside;
  if (inside && run('git', ['check-ignore', '-q', relative || '.']).status !== 0) {
    throw new CheckFailure(`The reports folder ${dir} is inside the repository and git does not ignore it.`, 'Use development/_reports/ or a folder outside the repository.');
  }
  return `reports folder ${dir}`;
}

function warnDocs() {
  if (fs.existsSync(path.join(ROOT, 'docs'))) {
    return 'docs/ exists (Storybook output): `npm run stylelint` will fail. Run `npx stylelint \'src/**/*.scss\' --rd` or delete docs/.';
  }
  return null;
}

/** True when <dir>/chrome-headless-shell-<platform>/chrome-headless-shell[.exe] exists. */
function headlessShellExists(dir) {
  if (!fs.existsSync(dir)) return false;
  return fs.readdirSync(dir)
    .filter((name) => name.startsWith('chrome-headless-shell-'))
    .some((name) => ['chrome-headless-shell', 'chrome-headless-shell.exe']
      .some((file) => fs.existsSync(path.join(dir, name, file))));
}

function checkBrowser() {
  const pinned = readJson(path.join(ROOT, 'package.json')).devDependencies?.playwright;
  const pkg = path.join(ROOT, 'node_modules/playwright/package.json');
  if (!fs.existsSync(pkg)) {
    throw new CheckFailure('Playwright is not installed.', 'npm ci');
  }
  const installed = readJson(pkg).version;
  if (pinned && installed !== pinned) {
    throw new CheckFailure(`Playwright ${installed} is installed; package.json pins ${pinned}.`, 'npm ci');
  }
  const require = createRequire(path.join(ROOT, 'package.json'));
  const executable = require('playwright').chromium.executablePath();
  // Headless runs (`npm run axe:browser`) launch the headless shell of the same
  // build, installed next to Chromium as chromium_headless_shell-<build>.
  const build = executable.match(/[/\\]chromium-(\d+)[/\\]/);
  const cache = build ? executable.slice(0, build.index) : null;
  const headless = build ? path.join(cache, `chromium_headless_shell-${build[1]}`) : null;
  if (!fs.existsSync(executable) || (headless && !headlessShellExists(headless))) {
    throw new CheckFailure(`Chromium for Playwright ${installed} is not installed.`, 'npx playwright install chromium');
  }
  return `Chromium for Playwright ${installed}`;
}

function checkOptional(values) {
  const given = OPTIONAL.filter((key) => values[key]);
  const exists = (key) => fs.existsSync(path.resolve(ROOT, expandHome(values[key])));
  const missing = given.filter((key) => !exists(key));
  if (missing.length > 0) {
    throw new CheckFailure(`These paths do not exist: ${missing.map((key) => `${key}=${values[key]}`).join(', ')}.`, 'Fix the path, or leave the value empty.');
  }
  return given.length > 0 ? `optional paths exist: ${given.join(', ')}` : 'no optional paths';
}

function main() {
  const ok = (message) => process.stdout.write(`ok    ${message}\n`);
  try {
    const args = parseArgs(process.argv.slice(2));
    const { file, values } = checkEnvironment(args);
    ok(`environment file ${file}`);
    ok(checkNode());
    ok(checkDependencies());
    ok(checkHooks());
    ok(checkGh());
    ok(checkReports(values));
    const warning = warnDocs();
    if (warning) process.stdout.write(`warn  ${warning}\n`);
    if (args.browser) ok(checkBrowser());
    ok(checkOptional(values));
  } catch (error) {
    if (!(error instanceof CheckFailure)) throw error;
    process.stdout.write(`fail  ${error.message}\nFix: ${error.fix}\n`);
    process.exit(1);
  }
  process.stdout.write('Preflight passed.\n');
}

main();
