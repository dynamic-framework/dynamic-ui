# Testing

What to run before asking for review, by kind of change, and what only runs in CI. The rules behind these checks are in [principles.md](principles.md).

## Requirements

- Node at the major version in `.nvmrc` (`engines` in `package.json` asks for 22 or later).
- `npm ci` after cloning and after every change to `package-lock.json`. It also installs the git hooks (`prepare: husky`).

Times below were measured on a laptop with dependencies installed; CI is slower.

## Hooks and the commit that counts

- `.husky/pre-commit` runs `lint-staged` (`.lintstagedrc`): `eslint --fix` on staged `src/` and `stories/` TypeScript files, `stylelint --fix` on staged `src/**/*.scss`.
- `.husky/commit-msg` runs commitlint on every local commit (`.commitlintrc`).
- Pull requests to `develop` are squashed: the commit that stays on `develop` is the pull request title plus ` (#1234)`. The `PR title` check lints that title (`.github/commitlint-pr-title.mjs`, at most 92 characters). Check it locally:

  ```bash
  printf '%s' "<pull request title>" | npx commitlint --config .github/commitlint-pr-title.mjs
  ```

## By kind of change

Run `npm run build` before `npm test`: some tests read the compiled CSS (see [Traps](#traps)).

| Change | Run locally before asking for review | Time |
|---|---|---|
| Component, hook or util (`src/components`, `src/hooks`, `src/utils`) | `npm run eslint`; `npx jest <path to spec>` while working; `npm run build`; `npm test`; `npm run test:a11y` | 16 s; 2 s; 35 s; 71 s; 4 s |
| Props or public types | the above, then `node scripts/generate-schema.mjs && npm run validate:registry` (after the build, which writes `registry/api.json`) | 27 s |
| Something that depends on layout (measurement, visibility, carousels, responsive props) | the above, then check it served in `npm run storybook` (http://localhost:6006) | starts in a few seconds |
| Styles (`src/style`) | `npx stylelint 'src/**/*.scss' --rd`; `npm run build`; `npm run stylelint:compat`; `npm run validate:css-vars`; `npm run check:svg-vars`; `node scripts/theme/build-known-tokens.mjs --check`, and if it fails, `npm run build:known-tokens` and commit `scripts/theme/known-tokens.json` | 3 s; 35 s; under 2 s each |
| Theme tools (`scripts/theme`) | `npx jest scripts/theme`; `npm run theme:validate -- examples/themes/theme-ejemplo.css` | 33 s; under 1 s |
| `api.json` and registry scripts (`scripts/generate-*`, `scripts/validate-*`) | `npm run build`; `npm run generate:registry && npm run validate:registry`; `npx jest scripts/` | 35 s; 54 s; 69 s |
| Stories and MDX (`stories/`) | `npm run eslint:stories`; `node scripts/check-docs-manifest.mjs --stories`; `npm run build` (Storybook serves `dist/` and loads its compiled CSS: `.storybook/main.ts:54-57`, `.storybook/preview-head.html:4`); `npm run build:storybook`, then `node scripts/check-docs-manifest.mjs docs/manifests/docs.json` and `node scripts/check-docs-manifest.mjs docs/manifests/components.json` | 6 s; under 1 s; 35 s; 30 s |
| Workflows (`.github/workflows`) | read the `on:` block: workflows that run on `release: published` cannot be exercised by a pull request | — |

`npm run test:coverage` runs the unit tests with a coverage report (72 s).

## Stories for manual checks

Stories that only exist to check a behavior by hand go in `stories/dev/`. `npm run storybook` loads them and `npm run build:storybook` does not (`.storybook/main.ts`), so they never reach the published Storybook or its manifests. They do not replace tests: what must not break is covered by a spec.

## What runs in CI

| Check | When | What it runs |
|---|---|---|
| `Lint and Test` (`.github/workflows/checks.yml`) | pull requests to `develop` and `master` | `npm ci`, `npm run build`, package contents, `known-tokens.json`, `validate:css-vars`, `check:svg-vars`, schema and `validate:registry`, `eslint`, `stylelint`, `stylelint:compat`, `npm run test`, `npm run test:a11y` |
| `PR title` (`.github/workflows/pr-title.yml`) | pull requests to `develop` and `master`, also when the title is edited | commitlint on the title |
| `Browser-only accessibility checks (axe-core + Playwright)` (`.github/workflows/a11y-browser.yml`) | pull requests to `master` only | `npm run build`, `npm run build:storybook`, `npm run axe:browser`; violations are reported as warnings |
| `storybook.yml`, `cdn.yml` | when a release is published | Storybook build, `check-docs-manifest` on the manifests, deployment |

`npm run axe:browser` runs the browser-only rules against the built Storybook (`docs/`). Locally it needs the Chromium build of the pinned Playwright version: `npx playwright install chromium`.

## Traps

- **`npm test` needs the compiled CSS.** `tests/style/buttons-css.spec.ts:26-27` fails with "Falta …/dist/css/dynamic-ui.css" when `dist/` does not exist. CI builds before testing (`checks.yml`); locally, run `npm run build` (or `npm run build:scss`) first.
- **Unit tests cannot see layout.** jsdom has no layout; `tests/setup.ts:13` stubs `ResizeObserver` and `tests/setup.ts:27-30` makes `matchMedia` always return `matches: false`. Verify layout-dependent behavior in a browser.
- **`npm run stylelint` fails once `docs/` exists.** It lints `**/*.css` (`package.json:81`) and `.stylelintignore` does not exclude `docs/`, so the built Storybook produces about 100,000 errors. CI never builds Storybook before linting. Use `npx stylelint 'src/**/*.scss' --rd`, or delete `docs/`.
- **`configureI18n` replaces the whole `interpolation` object.** It sets `prefix: '{'`, `suffix: '}'` and `escapeValue: false`, then spreads the caller's options over them (`src/utils/configureI18n.ts:18-24`). Custom delimiters work when the strings use them (`src/utils/tests/configureI18n.spec.ts:26-33`), but an `interpolation` without `prefix` and `suffix` falls back to i18next's `{{var}}`, so existing single-brace placeholders such as `{name}` are no longer replaced, and one without `escapeValue: false` HTML-escapes the values. Repeat the options you want to keep: `interpolation: { prefix: '{', suffix: '}', escapeValue: false, ... }`.
- **Breakpoints are read once.** `DContextProvider` reads the `--bs-breakpoint-*` custom properties in a `useLayoutEffect` whose only dependency is a stable callback (`src/contexts/DContext.tsx:254-272`). Changing the CSS breakpoints at runtime is not picked up.
- **The token generator uses the Sass in `node_modules`.** `scripts/generate-token-overrides.mjs:55-58` runs `node_modules/sass/sass.js` and exits if it is missing; it never uses a `sass` on the PATH. Run `npm ci` first.
