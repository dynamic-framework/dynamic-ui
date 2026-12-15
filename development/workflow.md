# Workflow

How work moves from an issue to a merged pull request in this repository: who decides what, how issues are classified, how a milestone is planned and how review works. The rules for opening an issue or a pull request are in [CONTRIBUTING.md](../CONTRIBUTING.md); releases are in [RELEASING.md](../RELEASING.md); the rules every change keeps are in [principles.md](principles.md); what to run before asking for review is in [testing.md](testing.md).

## Roles

- **The roadmap belongs to the maintainers:** priorities, milestones, and which issues each milestone contains.
- **Anyone on the team can take a milestone**, alone or with an agent. Whoever takes it plans and implements it inside that roadmap. A change to the roadmap (an issue that should enter or leave the milestone, a different priority) is proposed in their report, not applied.

## Issues

### Priority

Every open issue has a priority in the `Priority` issue field. Priority is judged by the **effect**, not by the cause:

| Priority | Effect |
|---|---|
| **P1** | Damage already published with no workaround, or exposure. For example: an unannounced breaking change in a minor or patch release; the package or the CDN carry something they must not; a component that cannot be used with a keyboard, or under a CSP, with no workaround. |
| **P2** | A published defect that breaks a requirement (CSP, WCAG AA) but has a workaround, or a gap in the release controls. |
| **P3** | A defect with a simple workaround or limited to one case; documentation that misleads. |
| **P4** | A minor defect, or an improvement nobody is waiting for. |
| **P5** | Cosmetic, or an idea without a real case. |

- Raise one level when there is no workaround, or when it touches accessibility, CSP or security.
- A feature has a priority too: P2 when someone is blocked waiting for it, P5 when nobody asked for it.
- Before closing an issue or changing its priority, verify what justifies it in the source: the code on `develop` or the published package. An issue title is not evidence.

### Type, milestone and assignment

- Every open issue has a type: `Bug`, `Feature`, `Task` or `Technical debt`. An issue that mixes a bug and a feature is split in two.
- Milestones are versions (`2.14.0`, `3.0.0`). The maintainers set them.
- Classifying does not assign. Whoever takes an issue assigns it to themselves.

### Status

GitHub moves the status of an issue; the organization project board follows it.

| Event | Status |
|---|---|
| New issue | Backlog |
| A person is assigned | Todo |
| A linked pull request is a draft | In progress |
| A linked pull request is ready for review | In review |
| The issue is closed | Done, or Not planned |

A pull request that only says `Refs #n` does not link the issue, so it does not move it: change that status by hand.

## Writing to GitHub

Changes to issues, labels, milestones and review comments are made in two steps:

1. A read-only plan: what would change, issue by issue, with the evidence.
2. When a maintainer confirms the plan, it is applied as written. A plan that was not confirmed is not applied.

## Planning a milestone

1. **Start from the real state.** List the open issues of the milestone and the open pull requests (`gh issue list --milestone <version>`, `gh pr list`). Do not plan from a summary or an earlier plan.
2. **Verify each diagnosis against `develop` before writing code.** For each issue, read the code at the current `origin/develop` and say whether the defect is still there, already fixed, partly fixed, different from what the issue says, or not real, citing files and lines. When the issue is about what consumers receive, check the published package too ([principles.md](principles.md), principle 9).
3. **Split the work into pull requests by files that do not overlap.** Each pull request owns its files; two issues that touch the same files go in one pull request, or in stacked pull requests by the same author. Size and stacking rules are in [CONTRIBUTING.md](../CONTRIBUTING.md).
4. **Write down what you propose and what you leave out.** Changes to the milestone go to the maintainers as proposals (see [Roles](#roles)).

## Review

Pull requests get an automated review. For each round of comments:

1. Read every comment and decide: fix it, or answer why it does not apply, with evidence (file and line, a test).
2. Address the whole round in **one commit**, run the checks again ([testing.md](testing.md)), push, and reply to each thread citing the commit SHA.
3. A comment whose fix would change the public API (props, types, CSS classes or custom properties) is answered "needs a decision" and left open for a maintainer.

The maintainers merge.
