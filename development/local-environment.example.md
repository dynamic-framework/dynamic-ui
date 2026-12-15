# Local environment (example)

Copy this file to `development/local-environment.md` and replace every `<placeholder>`. The copy is ignored by git: it stays on your machine.

`node scripts/preflight.mjs` reads the `env` block below, checks the machine and stops at the first problem with a `Fix:` line. From a worktree, point it to the copy in your main checkout: `node scripts/preflight.mjs --environment <main-checkout>/development/local-environment.md`. Add `--browser` before running `npm run axe:browser`.

```env
# Required. Absolute path of your local reports folder: development/_reports/
# inside the repository (ignored by git), or any folder outside it.
DYNAMIC_REPORTS_DIR=<absolute-path-to-reports-folder>

# Optional. Absolute path of a local app that consumes the package, to verify
# changes that need a served page (layout, carousels, CSP). Leave empty if none.
DYNAMIC_CONSUMER_APP=<absolute-path-or-empty>

# Optional. Absolute path of a folder with local clones of projects that use the
# Jest mocks published in jest/. Leave empty if none.
DYNAMIC_TEMPLATES_DIR=<absolute-path-or-empty>
```
