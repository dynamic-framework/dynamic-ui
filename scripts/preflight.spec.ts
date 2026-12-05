/**
 * Tests for preflight.mjs.
 *
 * The script is exercised through its CLI, from a temporary repository built
 * for each test: the contract is its output and its exit code. Each check is
 * tested in both directions: it fails on the bad case and passes on the good
 * one. `gh` is replaced by a stub placed first in PATH.
 *
 * The suite runs on POSIX only: the `gh` stub is a /bin/sh script and the hooks
 * test relies on permission bits, which Windows does not have. CI runs on
 * ubuntu-latest (.github/workflows/checks.yml).
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const PREFLIGHT = path.join(ROOT, 'scripts/preflight.mjs');
const NODE_MAJOR = process.versions.node.split('.')[0];

type Run = { status: number; stdout: string };

const describePosix = process.platform === 'win32' ? describe.skip : describe;

let workdir: string;
let binDir: string;
let count = 0;

beforeAll(() => {
  workdir = fs.mkdtempSync(path.join(os.tmpdir(), 'dynamic-preflight-'));
  binDir = path.join(workdir, 'bin');
  fs.mkdirSync(binDir);
  fs.writeFileSync(path.join(binDir, 'gh'), '#!/bin/sh\nexit "${FAKE_GH_EXIT:-0}"\n', { mode: 0o755 });
});

afterAll(() => {
  fs.rmSync(workdir, { recursive: true, force: true });
});

function write(file: string, contents: string): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, contents, 'utf8');
}

function writeJson(file: string, value: unknown): void {
  write(file, `${JSON.stringify(value, null, 2)}\n`);
}

function environment(values: Record<string, string>): string {
  const lines = Object.entries(values).map(([key, value]) => `${key}=${value}`).join('\n');
  return `# Local environment\n\n\`\`\`env\n${lines}\n\`\`\`\n`;
}

/** A repository where every check passes. */
function goodRepo(): string {
  count += 1;
  const repo = path.join(workdir, `repo-${count}`);
  fs.mkdirSync(repo);
  spawnSync('git', ['init', '-q'], { cwd: repo });
  spawnSync('git', ['config', 'core.hooksPath', '.husky/_'], { cwd: repo });
  write(path.join(repo, '.husky/_/h'), '');
  ['pre-commit', 'commit-msg'].forEach((hook) => {
    fs.writeFileSync(path.join(repo, '.husky/_', hook), '#!/usr/bin/env sh\n. "$(dirname "$0")/h"\n', { mode: 0o755 });
  });
  write(path.join(repo, '.nvmrc'), `${NODE_MAJOR}\n`);
  write(path.join(repo, '.gitignore'), '/development/_reports/\n/development/local-environment.md\n');
  writeJson(path.join(repo, 'package.json'), {
    name: 'fixture',
    repository: { type: 'git', url: 'git+https://github.com/example/library.git' },
    devDependencies: { playwright: '1.0.0' },
  });
  writeJson(path.join(repo, 'package-lock.json'), {
    packages: {
      '': {},
      'node_modules/a': { version: '1.0.0' },
      'node_modules/platform-only': { version: '1.0.0', optional: true },
    },
  });
  writeJson(path.join(repo, 'node_modules/a/package.json'), { name: 'a', version: '1.0.0' });
  const chromium = path.join(repo, 'cache/chromium-1/chrome');
  write(chromium, '');
  write(path.join(repo, 'cache/chromium_headless_shell-1/chrome-headless-shell-test/chrome-headless-shell'), '');
  writeJson(path.join(repo, 'node_modules/playwright/package.json'), { name: 'playwright', version: '1.0.0', main: 'index.js' });
  write(
    path.join(repo, 'node_modules/playwright/index.js'),
    `module.exports = { chromium: { executablePath: () => process.env.FAKE_CHROMIUM || ${JSON.stringify(chromium)} } };\n`,
  );
  fs.mkdirSync(path.join(repo, 'development/_reports'), { recursive: true });
  write(path.join(repo, 'development/local-environment.md'), environment({
    DYNAMIC_REPORTS_DIR: path.join(repo, 'development/_reports'),
    DYNAMIC_CONSUMER_APP: '',
    DYNAMIC_TEMPLATES_DIR: '',
  }));
  return repo;
}

function run(repo: string, args: string[] = [], env: Record<string, string> = {}): Run {
  const spawned = spawnSync('node', [PREFLIGHT, ...args], {
    cwd: repo,
    encoding: 'utf8',
    env: { ...process.env, PATH: `${binDir}${path.delimiter}${process.env.PATH}`, ...env },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  return { status: spawned.status ?? 0, stdout: spawned.stdout ?? '' };
}

function setEnvironment(repo: string, values: Record<string, string>): void {
  write(path.join(repo, 'development/local-environment.md'), environment({
    DYNAMIC_REPORTS_DIR: path.join(repo, 'development/_reports'),
    DYNAMIC_CONSUMER_APP: '',
    DYNAMIC_TEMPLATES_DIR: '',
    ...values,
  }));
}

describePosix('preflight', () => {
  test('passes on a ready repository', () => {
    const result = run(goodRepo());
    expect(result.stdout).toContain('Preflight passed.');
    expect(result.status).toBe(0);
  });

  test('rejects an unknown argument', () => {
    const result = run(goodRepo(), ['--nope']);
    expect(result.status).toBe(1);
    expect(result.stdout).toContain('Unknown argument: --nope');
  });

  describe('1. environment file', () => {
    test('fails when the file does not exist, and names the copy to make', () => {
      const repo = goodRepo();
      fs.rmSync(path.join(repo, 'development/local-environment.md'));
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('Fix: cp development/local-environment.example.md development/local-environment.md');
    });

    test('fails while a placeholder is left', () => {
      const repo = goodRepo();
      setEnvironment(repo, { DYNAMIC_CONSUMER_APP: '<absolute-path-or-empty>' });
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('still has placeholders: DYNAMIC_CONSUMER_APP');
    });

    test('fails without the required reports folder', () => {
      const repo = goodRepo();
      setEnvironment(repo, { DYNAMIC_REPORTS_DIR: '' });
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('has no value for DYNAMIC_REPORTS_DIR');
    });

    test('accepts a file saved with CRLF line endings', () => {
      const repo = goodRepo();
      const file = path.join(repo, 'development/local-environment.md');
      fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\n/g, '\r\n'));
      expect(run(repo).status).toBe(0);
    });

    test('reads the file given with --environment', () => {
      const repo = goodRepo();
      const elsewhere = path.join(workdir, `environment-${count}.md`);
      fs.renameSync(path.join(repo, 'development/local-environment.md'), elsewhere);
      expect(run(repo).status).toBe(1);
      expect(run(repo, ['--environment', elsewhere]).status).toBe(0);
    });
  });

  describe('2. Node version', () => {
    test('fails when the major version differs from .nvmrc', () => {
      const repo = goodRepo();
      write(path.join(repo, '.nvmrc'), `${Number(NODE_MAJOR) + 1}\n`);
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain(`.nvmrc asks for ${Number(NODE_MAJOR) + 1}`);
    });

    test('accepts a full version with a v prefix', () => {
      const repo = goodRepo();
      write(path.join(repo, '.nvmrc'), `v${process.versions.node}\n`);
      expect(run(repo).status).toBe(0);
    });
  });

  describe('3. dependencies', () => {
    test('fails when nothing is installed', () => {
      const repo = goodRepo();
      fs.rmSync(path.join(repo, 'node_modules'), { recursive: true });
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('Dependencies are not installed.');
      expect(result.stdout).toContain('Fix: npm ci');
    });

    test('fails when a package directory was deleted', () => {
      const repo = goodRepo();
      fs.rmSync(path.join(repo, 'node_modules/a'), { recursive: true });
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('differ from package-lock.json (1, first: node_modules/a)');
    });

    test('fails when an installed version differs from the lockfile', () => {
      const repo = goodRepo();
      writeJson(path.join(repo, 'node_modules/a/package.json'), { name: 'a', version: '0.9.0' });
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('differ from package-lock.json (1, first: node_modules/a)');
    });

    test('fails when an installed manifest is not valid JSON', () => {
      const repo = goodRepo();
      write(path.join(repo, 'node_modules/a/package.json'), '{"name": "a", "vers');
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('differ from package-lock.json (1, first: node_modules/a)');
      expect(result.stdout).toContain('Fix: npm ci');
    });

    test('ignores a missing optional package', () => {
      const repo = goodRepo();
      expect(run(repo).stdout).toContain('installed packages match package-lock.json');
    });
  });

  describe('4. hooks', () => {
    test('fails when .husky/_ has no wrappers', () => {
      const repo = goodRepo();
      fs.rmSync(path.join(repo, '.husky/_'), { recursive: true });
      fs.mkdirSync(path.join(repo, '.husky/_'));
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('The git hooks are not installed.');
    });

    test('fails when a wrapper is not executable', () => {
      const repo = goodRepo();
      fs.chmodSync(path.join(repo, '.husky/_/commit-msg'), 0o644);
      expect(run(repo).status).toBe(1);
    });

    test('fails when core.hooksPath is not set', () => {
      const repo = goodRepo();
      spawnSync('git', ['config', '--unset', 'core.hooksPath'], { cwd: repo });
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('The git hooks are not installed.');
    });
  });

  describe('5. GitHub CLI', () => {
    test('fails when gh cannot read the repository', () => {
      const result = run(goodRepo(), [], { FAKE_GH_EXIT: '1' });
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('gh cannot read example/library.');
    });

    test('passes when gh can read the repository', () => {
      expect(run(goodRepo()).stdout).toContain('gh can read example/library');
    });
  });

  describe('6. reports folder', () => {
    test('fails when the folder does not exist', () => {
      const repo = goodRepo();
      fs.rmSync(path.join(repo, 'development/_reports'), { recursive: true });
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('does not exist.');
      expect(result.stdout).toContain('Fix: mkdir -p');
    });

    test('fails when a folder inside the repository is not ignored', () => {
      const repo = goodRepo();
      fs.mkdirSync(path.join(repo, 'notes'));
      setEnvironment(repo, { DYNAMIC_REPORTS_DIR: path.join(repo, 'notes') });
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('git does not ignore it');
    });

    test('treats a folder whose name starts with two dots as inside the repository', () => {
      const repo = goodRepo();
      fs.mkdirSync(path.join(repo, '..reports'));
      setEnvironment(repo, { DYNAMIC_REPORTS_DIR: path.join(repo, '..reports') });
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('git does not ignore it');
    });

    test('accepts an existing folder outside the repository', () => {
      const repo = goodRepo();
      const outside = fs.mkdtempSync(path.join(workdir, 'reports-'));
      setEnvironment(repo, { DYNAMIC_REPORTS_DIR: outside });
      expect(run(repo).status).toBe(0);
    });
  });

  describe('7. docs/ folder', () => {
    test('warns when docs/ exists, without stopping', () => {
      const repo = goodRepo();
      fs.mkdirSync(path.join(repo, 'docs'));
      const result = run(repo);
      expect(result.stdout).toContain('warn  docs/ exists');
      expect(result.status).toBe(0);
    });

    test('says nothing when docs/ does not exist', () => {
      expect(run(goodRepo()).stdout).not.toContain('warn');
    });
  });

  describe('8. browser (--browser)', () => {
    test('fails when the installed Playwright differs from the pinned version', () => {
      const repo = goodRepo();
      writeJson(path.join(repo, 'node_modules/playwright/package.json'), { name: 'playwright', version: '0.9.0', main: 'index.js' });
      const result = run(repo, ['--browser']);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('Playwright 0.9.0 is installed; package.json pins 1.0.0.');
    });

    test('fails when Chromium is missing', () => {
      const result = run(goodRepo(), ['--browser'], { FAKE_CHROMIUM: path.join(workdir, 'no-chromium') });
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('Fix: npx playwright install chromium');
    });

    test('fails when the headless shell folder is empty', () => {
      const repo = goodRepo();
      fs.rmSync(path.join(repo, 'cache/chromium_headless_shell-1/chrome-headless-shell-test'), { recursive: true });
      expect(run(repo, ['--browser']).status).toBe(1);
    });

    test('fails when the headless shell of the same build is missing', () => {
      const repo = goodRepo();
      fs.rmSync(path.join(repo, 'cache/chromium_headless_shell-1'), { recursive: true });
      const result = run(repo, ['--browser']);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('Chromium for Playwright 1.0.0 is not installed.');
    });

    test('passes when Chromium is installed, and is skipped without --browser', () => {
      const repo = goodRepo();
      expect(run(repo, ['--browser']).stdout).toContain('Chromium for Playwright 1.0.0');
      const without = run(repo, [], { FAKE_CHROMIUM: path.join(workdir, 'no-chromium') });
      expect(without.status).toBe(0);
      expect(without.stdout).not.toContain('Chromium');
    });
  });

  describe('9. optional paths', () => {
    test('fails when a given path does not exist', () => {
      const repo = goodRepo();
      setEnvironment(repo, { DYNAMIC_CONSUMER_APP: path.join(workdir, 'missing-app') });
      const result = run(repo);
      expect(result.status).toBe(1);
      expect(result.stdout).toContain('These paths do not exist: DYNAMIC_CONSUMER_APP=');
    });

    test('passes when a given path exists', () => {
      const repo = goodRepo();
      setEnvironment(repo, { DYNAMIC_TEMPLATES_DIR: workdir });
      expect(run(repo).stdout).toContain('optional paths exist: DYNAMIC_TEMPLATES_DIR');
    });
  });
});
