FALSE_POSITIVE

Evidence: The flagged line is `animationRange: \`0px ${COMPACTION_DISTANCE}\``at line 65 of`packages/ui/src/design-system/tokens/stickyHeader.stylex.ts`, inside `compaction.timeline`. The only report is "This is not a key that is allowed by stylex"; there is no explanation or trace. The rule is meant to catch style keys StyleX cannot compile or that are not valid CSS, and `animationRange` is neither:

- **It is valid CSS.** `animation-range` is the shorthand for `animation-range-start` and `animation-range-end` in the scroll-driven animations spec. The file itself gates every animation on `@supports (... (animation-range: 0% 100%))`, and ADR-173 records the choice (option 4).
- **StyleX compiles it.** `stickyHeader.test.ts` builds the real module through `compileStylexCode`, which runs the real `@stylexjs/unplugin` transform. At line 147 the test expects `animation-range: 0 120px` on all five timed hooks (band, control, foldOnCompact, row, title). A key the compiler refused could not produce that output.
- **The lint allowlist is just behind the spec.** The neighbouring `animationTimeline` key on line 68 is not flagged. The repository already treats this kind of gap as a known lint limitation: `TooltipContent.stylex.ts` and `TooltipTrigger.stylex.ts` carry `eslint-disable-next-line @stylexjs/valid-styles` comments for CSS anchor positioning. Those are recorded as permanent suppressions in `docs/agents/public-package-suppressions.json` with the reason "StyleX's property allowlist predates" the spec (ADR-002).

One practical point: the rule is set to `'error'` in `packages/vite-configs/src/eslint.custom-rules.shared.config.mjs`, so lint will still fail on this line. That needs an inline disable with a reason, plus a matching entry in the suppressions file, as was done for the Tooltip files. It does not change the code.

Check: I tried six attacks and each failed.

- **Invalid property.** It failed: `animation-range` is a standard property, and the `@supports` query in the same file tests for it.
- **Compiler rejects or drops the key.** It failed: `compileStylexCode.util.ts` uses the real unplugin, and `stickyHeader.test.ts:147` expects the compiled `animation-range` declaration on all five timed hooks.
- **Normalized value `0 120px` is invalid.** It failed: a zero `<length-percentage>` may be written without a unit, and there is no `<number>` ambiguity in this grammar.
- **A later `animation` shorthand resets the range.** It failed: searching `stickyHeader.stylex.ts` found no `animation` shorthand. The hooks set only `animationName`, and none of them repeats a property from `compaction.timeline` in the composed arrays.
- **Another caller or input reaches this key with a different value.** It failed: searching the repo for `animationRange|animation-range` finds the key only at this line. The value is the constant `COMPACTION_DISTANCE`, and it reaches callers only through the exported `stickyHeaderStyles` arrays.
- **The repo treats this rule as a real violation.** It failed: the existing `@stylexjs/valid-styles` suppressions in `TooltipContent.stylex.ts` and `TooltipTrigger.stylex.ts`, and their entries in `docs/agents/public-package-suppressions.json`, record this rule's errors as allowlist gaps. I could not inspect the eslint plugin's own allowlist, because there is no `node_modules` in the export.
