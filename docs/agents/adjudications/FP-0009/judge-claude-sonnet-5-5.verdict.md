REAL

Evidence:

- **The finding.** `@stylexjs/valid-styles` flags `animationRange` at line 65 of `packages/ui/src/design-system/tokens/stickyHeader.stylex.ts` ("not a key that is allowed by stylex"). It doesn't flag `animationTimeline` on line 68. So StyleX's allowlist is missing `animationRange` specifically, and the report is accurate about what the rule checks.
- **The rule is on.** `packages/vite-configs/src/eslint.custom-rules.shared.config.mjs:262` sets it to `'error'`.
- **No suppression here.** The flagged line has no disable comment. The rest of the repo handles the same situation with an inline disable and a reason:
  - `TooltipContent.stylex.ts` and `TooltipTrigger.stylex.ts` use `// eslint-disable-next-line @stylexjs/valid-styles -- CSS anchor positioning; StyleX's allowlist predates the spec (ADR-002)`.
  - `docs/agents/public-package-suppressions.json` tracks these suppressions.
- **No exemption in the docs.** ADR-173 does not mention an exemption for `animationRange`.
- **What I couldn't check.** There is no `node_modules` in the export, so I couldn't read the plugin's allowlist directly. The inference comes from which key the analyzer flagged.
- **Why I kept it.** `animation-range` is valid CSS, and the test at `stickyHeader.test.ts:147` reads it back, so the code probably works. But the lint error is real under the repo's own policy, and it needs a documented suppression like the Tooltip files have. The evidence is balanced at best, so I rule REAL.

Fix: In `packages/ui/src/design-system/tokens/stickyHeader.stylex.ts`, add this comment on the line directly above line 65 (`animationRange: ...`):
`// eslint-disable-next-line @stylexjs/valid-styles -- CSS scroll-driven animation (animation-range); StyleX's allowlist predates the spec (ADR-173)`
Then add a matching entry for this file to `docs/agents/public-package-suppressions.json`, following the format of the Tooltip entries around line 244.
