# Ingredient coverage QA reconciliation — December 11, 2026

## Objective and baseline

Reconcile the Menu Lottery regression suite with ingredient additions already merged in PRs #26, #27 and #28. The implementation baseline is main commit `183db96aa43e88dabb3a9ca4f8d61a6bf1c01d89`.

The baseline suite reproduces the latest main-branch Actions result locally: 110 tests, 96 passed, 14 failed. Every failure occurs at an obsolete catalog membership, count, ranking, or coverage-label assertion. The three photo-shopping PRs changed `grocery.js` without updating those expectations.

## Pre-implementation QA

| Area | Finding | Corrective action or acceptance criterion |
| --- | --- | --- |
| Governing requirements | PASS | Read root AGENTS.md and recover the prior ingredient-coverage checkpoint. |
| Authorized scope | PASS | Prepare reversible QA maintenance under the owner's Continue instruction. |
| Current functional checks | FAIL | Correct the 14 outdated assertions against the merged public catalog. |
| Ingredient preservation | PASS | Assert exact public ingredient names, amounts, departments and order from PRs #26–28. |
| Partial and optional coverage | PARTIAL | Add regression checks for all five partial exclusions and selection/reversion of the four optional versions. |
| Recipe/publication changes | N/A | This correction changes tests and this report. |
| Private-source handling | PASS | Expected rows come from already published commits; original photos were not reread during this QA correction. |
| Pending branches | PENDING | Reconcile PRs #25 and #29 against current main before evaluating their coverage claims. |
| Android acceptance | N/A | This change contains no client-served asset changes. Existing runtime phone acceptance remains separate. |

## Recovered current inventory

The running publication and grocery functions produce the following with empty version preferences:

| Inventory | Count |
| --- | ---: |
| Lottery positions | 100 |
| Public recipe versions | 31 |
| Default published recipe links | 27 |
| Optional recipe versions | 4 |
| Legacy/photo shopping templates | 18 |
| Complete default shopping mappings after publication overrides | 42 |
| Partial shopping mappings | 5 |
| Positions without default shopping rows | 53 |
| Complete mappings with all four optional versions selected | 45 |

These counts overlap. The 42 mappings describe ingredient shopping coverage and include household estimates. They do not establish whole-recipe source verification or cooking readiness. Option #41 replaces an existing household template; the other three optional versions add coverage. Selecting and reverting them must return to the same baseline.

The nine merged full-template additions are #7, #9, #31, #32, #38, #45, #59, #69 and #80. The two newer partial lists are #5 (chicken without fries) and #61 (meatballs without buns). Existing partial lists #12, #18 and #50 remain partial.

## Correction

- Update seven existing test files to the current 18-template catalog and 42-mapping integrated coverage.
- Update the pizza-sauce pantry expectation to include the already-added Pizza Burgers template and preserve the existing ranking order, refresh and saved-state assertions.
- Add `tests/current-photo-grocery-coverage.test.cjs` to preserve all eleven newly added public full/partial row sets and their documented gaps.
- Verify partial lists stay out of complete coverage and pantry scoring, and optional source versions require deliberate selection and restore the original state on reversion.

All application files remain byte-identical to the baseline. This correction performs no recipe-data edit, source-status promotion, lock change, private-source export, default-version change or deployment. No cache bump is required for test/report changes.

## Corrective-action verification

- `node --test --test-reporter=tap tests/*.test.cjs`: **113 passed, 0 failed** on local Node.js 24.24.0. GitHub Actions uses Node.js 22 and must confirm the submitted commit separately.
- Existing CI JavaScript syntax commands: **PASS**.
- `git diff --check`: **PASS**.
- Mutation checks in disposable copies: deleting a newly mapped photo entry, changing its photographed quantity, and incorrectly including partials in complete coverage each fail the new regression checks. Application source in the working branch is untouched by those checks.

## Pending risks and continuation

PR #25 was authored before PRs #26–28. Its proposed 34-mapping count is stale because #31 now has a shopping template on main. PR #29 is stacked on #25 and still describes a 33-mapping baseline and 36-mapping release. Its branch lacks the later main shopping additions. Reconcile these branches with current main and recompute coverage and recipe-version precedence before considering release. A branch-to-main diff alone does not prove a three-way merge would delete additions.

The older #53 paprika/yield discrepancy remains a separate recipe-version evidence issue. This test correction preserves the current runtime and does not certify that formulation. Exact ingredient-version reconciliation must follow the governing archive evidence and recipe-specific change controls.

Next action: inspect this correction's GitHub Actions result, then review the draft PR. Merge and production approval remain explicit release gates. Afterward, reconcile pending publication branches against the current 42-mapping baseline before proposing further coverage changes.

## Evidence

- [PR #26](https://github.com/wesleykeeney-dotcom/Vale-Keeney-Menu-Lottery-/pull/26)
- [PR #27](https://github.com/wesleykeeney-dotcom/Vale-Keeney-Menu-Lottery-/pull/27)
- [PR #28](https://github.com/wesleykeeney-dotcom/Vale-Keeney-Menu-Lottery-/pull/28)
- [Baseline failed QA](https://github.com/wesleykeeney-dotcom/Vale-Keeney-Menu-Lottery-/actions/runs/45263645611)
- [Pending #25](https://github.com/wesleykeeney-dotcom/Vale-Keeney-Menu-Lottery-/pull/25)
- [Pending #29](https://github.com/wesleykeeney-dotcom/Vale-Keeney-Menu-Lottery-/pull/29)

Governing directives: repository AGENTS.md, Master Project Continuity & Context Preservation Directive v1.0, Universal Pre-Implementation QA Directive v1.0, and the owner's photographed-ingredient authority decision. This report is a QA correction proposal, with remote CI, PR state and continuation captured in the project checkpoint after submission.

## PR #31 integration — December 18, 2026

The owner explicitly authorized merging PR #31. Before merge, the test correction was incorporated into that branch. The three recipe-card additions raise the publication count to 34 and the default recipe-link count to 30. Grocery coverage stays at 42 complete default mappings plus five partial lists, with 53 positions lacking default rows.

Local acceptance passed all 117 tests, including the four recipe-card tests and three coverage regressions. This integration retains PR #31's existing application files and recipe instructions exactly. Only QA files and this report were added to its reviewed head. GitHub Actions must pass on the updated head before the authorized merge proceeds. Record final merge, main QA and Pages deployment in the project checkpoint.

PR #25 overlaps the Pizza Burgers publication now included in #31. PR #29 is stacked on #25 and must be reconciled with the new main before further release; neither older branch is part of this authorization. PR #30's test correction is incorporated as a new child commit of #31, leaving #30's separate PR state untouched. Existing Android/offline acceptance remains pending.
