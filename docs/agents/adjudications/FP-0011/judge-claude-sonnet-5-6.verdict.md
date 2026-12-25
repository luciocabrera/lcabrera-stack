FALSE_POSITIVE

Evidence:

- **What is flagged:** line 45, columns 5–24, of `pageTransition.stylex.ts` covers exactly the key `viewTransitionClass`. The message says StyleX does not allow that key. `viewTransitionName` on line 46 is not reported.
- **What the rule protects against:** `valid-styles` catches keys or values in `stylex.create` that are not real CSS or that StyleX cannot compile, so the style would be silently lost or wrong.
- **The property is real CSS:** `viewTransitionClass` is `view-transition-class`, from CSS View Transitions Level 2. It is the property that makes the `::view-transition-*(*.class)` selectors match.
- **The value is right:** `hooks.element` receives only `page`, `sharedElement` or `stillElement` (lines 51–53). All three come from `stylex.viewTransitionClass()`, StyleX's own API for producing such a class name.
- **StyleX carries it through:** `pageTransition.test.ts` compiles the module with `@stylexjs/unplugin`. It reads `--x-viewTransitionClass` from `stylex.props` and finds the matching `::view-transition-<part>(*.<class>){…}` rules.
- **It is needed at runtime:** `apps/showcase/e2e/page-transition.spec.ts` expects a 480ms duration on `::view-transition-group(swatch-cobalt)` and 250ms on the root. Those durations are set only through the class selectors, so they depend on this property reaching the element.
- **Limits of this check:** I could not run either test. The unit test does not assert the `view-transition-class:` declaration itself. The export has no `node_modules`, so I did not read the plugin's allowlist or the StyleX compiler. That the allowlist lacks this key is inferred from the finding, the valid CSS name and the unflagged sibling key.

Check: The finding would be real if a caller passed something other than a view transition class name, if StyleX dropped or mangled the declaration, or if a project config or output step removed it. I looked in:

- the callers: `pageTransition.stylex.ts` lines 50–54, `apps/showcase/src/root/Root.layout.tsx` and `apps/showcase/src/routes/swatches/swatches.stylex.ts`
- the compile path and tests: `packages/ui/src/utils/tests/compileStylexCode.util.ts`, `packages/ui/src/design-system/tokens/pageTransition.test.ts` and `apps/showcase/e2e/page-transition.spec.ts`
- the lint config: `packages/vite-configs/src/eslint.custom-rules.shared.config.mjs`, where `valid-styles` is plain `'error'` with no options
- a search of the `.mjs`, `.js`, `.cjs`, `.css` and `.json` files under `packages/` for `viewTransitionClass`, `view-transition` or `propLimits`, which matched nothing

None of these shows such a caller, input or configuration.
