# Recipe reconciliation review candidate — 2026-12-26

Review-only; no production release. Base: 572e7320cad198bd865b7c689de266a6e394a3b8 (merged PR #31). The creator selected this scope for review. The private Cooking Vault and original recipe records are unchanged.

## Scope and evidence

- #7 Bacon Mac & Cheese Taquitos, #9 Garlic Butter Steak Bites: add explicit photo-ingredient links while retaining exact existing named grocery rows. #7 source does not explain when to add cheddar; #9 has no pictured method/yield. Both remain method-incomplete. Five source stages for #7 are retained but not activated as cooking instructions.
- #19 Cheesy Sloppy Cheeseburger Pasta, #55 One-Pot Taco Rice: optional named photo choices from earlier review branch #29, not defaults. #55 has no photographed directions. Existing four opt-ins and #32/#45 current defaults remain unchanged.
- #51 Pizza Quesadillas, #68 Garlic Parmesan Chicken Thighs: selected saved household formulations, separate from unresolved historical original sources. No package sizes fabricated. Optional ingredients omitted from automatic shopping.
- #85 restores measured seasonings, whole onion and pepper and method details confirmed by [Cooking in the Midwest](https://cookinginthemidwest.com/blog/cheese-steak-hamburger-helper/). Existing recipe identity unchanged.
- #87 specifies canned chicken, categorizes seasoning, flags missing air-fryer temperature; source timing retained as historical evidence. Generic chicken checkmarks are not assumed to mean canned chicken. Name-only pantry and checklist records remain intact.
- #88 marks the conditional finishing bouillon optional; the revised household Booyah is not the locked family original.

## QA and release gates

- 100 immutable IDs; 44 complete default grocery mappings, 5 partial and 51 unmapped. 40 publication records including 34 default links and six opt-ins; selecting all opt-ins yields up to 49 complete mappings (not 49 defaults). 27 default links are marked method-complete; app labels alone do not establish kitchen readiness.
- Local Node v24.24.0 baseline 117/117; candidate 123/123; syntax checks and diff check passed. Six new regressions cover exact unaffected-row digest, the two default cards, incomplete source warnings, opt-in selection/reversion and saved state, and three corrections. A disposable mutation changing thigh count was detected and restored; final tests passed.
- Offline cache v27; the local browser test could not start Chromium because the installed launcher points to a missing executable. Actual browser/PWA, GitHub Actions, deployment, and Android acceptance remain pending.
- No external export or production merge approved by review alone. Review-only data uses the runtime's expected publication flag to exercise the real data contract. Prior to pushing to the public remote, require explicit approval to export these reviewed recipe versions. No private Drive references, original archives, membership credentials, or family account data added.
- Deferred: #10/#14 and second #19 photo variants require multi-version UI; #38 and #80 separate review; #50 mushroom source not selected; #53 paprika discrepancy; #42 side amounts; unresolved #7 and #87 method details.
- Next: public review branch and draft PR only after authorizes exact reviewed export; check CI at exact head. Then obtain separate merge approval. Test actual phone: 100 IDs, #51/#68 recipe view & weekly/preview groceries, #19/#55 opt-in/revert, #87 name-only pantry handling, #88 optional bouillon, checkmarks, schedule and offline reload. No main changes or deployment.
