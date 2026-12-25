REAL

Evidence:

- **The finding:** `@stylexjs/valid-styles` flags `animationRange` at line 25 of `packages/ui/src/components/ScrollProgress/ScrollProgress.stylex.ts`. The report is accurate about what the rule checks. The same file uses `animationTimeline`, `animationName` and `viewTimelineName`, and none of them is flagged. So only `animationRange` is missing from the plugin's allowlist.
- **No suppression on the flagged line:** The line has no disable comment, so the rule's error fires as configured. It is the same situation as FP-0009 at `packages/ui/src/design-system/tokens/stickyHeader.stylex.ts:85-86`. That file now suppresses `animationRange` with an inline disable comment. The Tooltip files (`TooltipContent.stylex.ts`, `TooltipTrigger.stylex.ts`) handle the same allowlist gap the same way.
- **The property is valid CSS and works:** `stickyHeader.test.ts:403` reads `animation-range` back from the compiled output. The code works, but the repo's policy is a documented inline suppression, which this line lacks.
- **Limits of the check:** The export has no `node_modules`, so I couldn't read the plugin's allowlist directly. I inferred the gap from which key was flagged. The search of `docs/agents/public-package-suppressions.json` for `stickyHeader` found nothing, so I didn't verify its entry format.

Fix: In `packages/ui/src/components/ScrollProgress/ScrollProgress.stylex.ts`, add this comment on the line directly above line 25 (`animationRange: ...`):
`// eslint-disable-next-line @stylexjs/valid-styles -- animation-range is valid CSS that StyleX compiles; the plugin's allowlist lacks it (see FP-0009, FP-0010)`
If `docs/agents/public-package-suppressions.json` tracks inline suppressions, add a matching entry for this file, following the format of the existing Tooltip entries.
