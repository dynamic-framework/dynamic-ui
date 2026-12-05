// Config for the "PR title" check: the repo config without defaultIgnores
// (which accept `2.13.0`, `Merge …`).
import { readFileSync } from 'node:fs';

const base = JSON.parse(readFileSync(new URL('../.commitlintrc', import.meta.url), 'utf8'));

// The squash merge appends " (#1234)" (8 characters) to the PR title in the develop commit.
// The commit header must not exceed 100 characters, so the PR title is limited to 92.
const HEADER_MAX = 100 - ' (#1234)'.length;

export default {
  ...base,
  defaultIgnores: false,
  // Title of GitHub's "Revert" button.
  ignores: [(title) => /^Revert ".+"$/.test(title.trim())],
  rules: {
    ...base.rules,
    'header-max-length': [2, 'always', HEADER_MAX],
  },
};
