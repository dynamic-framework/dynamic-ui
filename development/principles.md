# Design principles

The rules every change to `@dynamic-framework/ui-react` keeps, with the reason for each. They are written for anyone who changes this repository, and for the agent working with them. Each principle cites the issue or pull request it came from; read it when you need the full case.

Each principle has three parts: the rule, **Why** (what happened in this repository), and **Enforced by** (the check, test or script that keeps it today, or `nothing yet`).

## 1. What is published is a contract

Minor and patch releases are additive; a breaking change is announced and waits for the next major.

- **Why:** #1233 asked to restrict `size` of `DButton` and `DBadge` to `sm | lg`, and stated that it breaks the typing of anyone passing other strings, so it belonged in the next major. It was merged as `fix(types)` in #1263 and shipped in 2.12.0 as a bug fix, without a breaking-change notice.
- **Enforced by:** nothing yet. The release notes section comes from the branch prefix (`.github/labeler.yml`), and the `BREAKING CHANGE` label is set by hand (`RELEASING.md`). `API_CONTRACT.md` versions the `api.json` schema, not the package.

## 2. Types govern the type metadata derived from them

The published TypeScript types are the source of truth for the type metadata in `api.json` (components, props, types, required). A difference there is a bug in the generator. The Storybook manifests are not derived from the types: their snippets, MDX content and defaults come from the stories, the MDX pages and the component source, which are fixed where they live.

- **Why:** in #1350, `DConfirmModalContainer` had no entry in `api.json` because components were enumerated by folder instead of by export. After that fix, #1383 found the `type` of 12 props still differing from the `.d.ts`, and three exported components still missing.
- **Enforced by:** `npm run validate:registry`, which compares `api.json` with the `.d.ts`, in the "Validate api.json" step of `.github/workflows/checks.yml`.

## 3. Generated artifacts are not edited by hand

`scripts/theme/known-tokens.json`, `api.json`, the registry and the compiled CSS are generated. To change them, change their source (SCSS, types, stories, the package version) or fix the generator when it is wrong, then regenerate; never edit the output.

- **Why:** in #1321, `known-tokens.json` still described the CSS of 2.10.0 while the package shipped 2.12.0, so `theme-expand` rejected valid `var(--bs-skeleton-*)` references. The file was regenerated and a check was added so it cannot drift again.
- **Enforced by:** `node scripts/theme/build-known-tokens.mjs --check` and `npm run validate:registry` in `checks.yml`; `dist/` and `registry/` are ignored by git. `npm version` regenerates `known-tokens.json` through `postversion`.

## 4. Accessibility and CSP are requirements, not improvements

A component that cannot be used with a keyboard, a screen reader, forced colors or a strict Content Security Policy is defective.

- **Why:**
  - #1250: the toast container injects styles at runtime and breaks a CSP without `'unsafe-inline'`.
  - #1272: buttons lose their shape in forced colors mode.
  - #1185: `DProgress` had a fixed English `aria-label` that could not be overridden.
  - #1339 and #1317: dialogs without an accessible name; #1340 and #1353 added `ariaLabelledby` to dialogs and `aria-expanded` to `DCollapse`.
- **Enforced by:**
  - `npm run test:a11y` (jest-axe, one `*.a11y.test.tsx` per component, #1152) blocks every pull request; it disables the color contrast rules, which jsdom cannot evaluate (`tests/a11y/axeHelper.ts`).
  - `npm run axe:browser` runs those rules in a real browser on pull requests to `master`, but reports violations as warnings and never fails on them (`scripts/generate-a11y-browser-warnings.ts`).
  - CSP: nothing yet.

## 5. Theming is done with CSS custom properties and validated with the theme tools

A theme overrides custom properties, starting from the `-rgb` triplets, and is checked with the tools in `scripts/theme/` (`theme-expand`, `theme-validate`, `theme-diff`), not by eye.

- **Why:**
  - #1309: a zone that redefines a triplet does not carry the aliases computed in `:root`.
  - #1313: a rule that groups several zones in one selector list is not validated as a zone.
  - #1370: SVG icons in data URIs did not follow the theme color.
  - #1117 fixed malformed custom property names (`--bs-bs-`, `--bs---`), and #1376 added a check so they cannot return.
- **Enforced by:** `npm run validate:css-vars` and `npm run check:svg-vars` in `checks.yml`; the `*.spec.ts` tests of `scripts/theme/`, which run in `npm test`. Nothing runs `theme-validate` on the library CSS in CI yet.

## 6. What depends on layout is verified served, not in jsdom

Anything that depends on layout, measurement, visibility, carousels or mounting is verified in a browser (Storybook or a consuming app), not only in unit tests.

- **Why:** in #1318, the focusable-elements helper included an `<input type="file">` hidden with `display: none`. The two environments disagreed: in jsdom, which has no layout, focus moved to the hidden input; in a browser it stayed on the dialog container. #1152 disables the color contrast rules in jsdom because they cannot be evaluated without painting. `tests/setup.ts` stubs `ResizeObserver` and makes `matchMedia` always return `false`.
- **Enforced by:** only `npm run axe:browser` on pull requests to `master`, as warnings.

## 7. What is published on npm, the CDN and Storybook is public and cannot be withdrawn

Every published version stays available. Nothing in the package, the CDN or Storybook may carry local paths, internal comments, tests or names that do not belong to this library.

- **Why:** #1326 removed absolute paths of the build machine from `api.json` and `components.json`, noting that what is published on npm, the versioned CDN and Storybook cannot be withdrawn. #1327 removed tests and internal comments from the package.
- **Enforced by:** the "Check package contents" step of `checks.yml`, which only looks for test files; the absolute-path check of `scripts/check-docs-manifest.mjs`, which runs only when a release is published (`storybook.yml`, `cdn.yml`). Nothing checks content such as names or hosts yet.

## 8. Documentation served in Storybook is part of the contract

People and agents read the MDX pages and `manifests/docs.json` as instructions; an example that does not work is a defect.

- **Why:** #1234 found that `DesignTokens.mdx` and `CSSDistribution.mdx` taught setting hex values on the color wrappers (`--bs-primary: #…`), so a theme that followed the documentation changed the brand only partly; #1302 corrected the same page. `scripts/check-docs-manifest.mjs` exists because `manifests/docs.json` is read as documentation.
- **Enforced by:** `scripts/check-docs-manifest.mjs`, only when a release is published. Its `--stories` mode checks the MDX sources without a build and is not part of `checks.yml` yet.

## 9. Measure before designing, and measure what is published

A change starts from a measurement, not an assumption, and the measurement includes the published artifact (npm package, CDN, Storybook), not only the repository. A guard is calibrated in both directions: it fails on the bad case and passes on the good one.

- **Why:** #1326 found build-machine paths in published artifacts that the repository sources did not show. In #1400 the pull request title rule was tested with a 92-character title that passes and a 93-character one that fails before it was required. For example, `jest/` and `dist/index.esm.js` look unused inside the repository, yet both have consumers outside it: projects that load the Jest mocks, and the CDN URL of the ESM bundle.
- **Enforced by:** nothing yet; it is a working practice.
