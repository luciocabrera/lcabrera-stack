FALSE_POSITIVE

Evidence: Every attack failed. The rule guards against keys that are not real CSS properties, or that StyleX cannot turn into working styles, and `viewTransitionClass` is neither.

- **The flagged code.** `packages/ui/src/design-system/tokens/pageTransition.stylex.ts:45` sets `viewTransitionClass: transitionClass` in a dynamic `stylex.create` entry. The report objects only to the key, not to its value.
- **The property is real.** `view-transition-class` is defined in CSS View Transitions Level 2. It takes `none` or custom identifiers, and `::view-transition-group(*.name)` selectors match on it. This is from my knowledge of the spec, not from a file in the tree.
- **The value is the right kind.** `page`, `sharedElement` and `stillElement` (lines 24-41) are results of `stylex.viewTransitionClass(...)`, which generates class names for this property. `hooks` is not exported, so no caller can pass another class.
- **The styles depend on the key.** `packages/ui/src/design-system/tokens/pageTransition.test.ts` compiles the module with the real StyleX plugin. It uses the class held in `--x-viewTransitionClass` to find the matching `::view-transition-*` rules.
- **A browser test covers the result.** `apps/showcase/e2e/page-transition.spec.ts` expects 480 ms on `::view-transition-group(swatch-cobalt)`. That duration is set only in the `sharedElement` class, so it cannot apply unless line 45 produces a working declaration.
- **The repository has seen this gap before.** `docs/agents/public-package-suppressions.json` records the same rule lacking the CSS anchor positioning properties. `docs/agents/adjudications/FP-0009.json` records the owner's FALSE_POSITIVE ruling on `animationRange`. I treated these as context, not proof.
- **Not verified.** The export has no `node_modules`, so I could not read the plugin's allowlist or the compiler source. I read the tests but could not run them.

Check: I tried eight attacks, and each failed.

- **Misspelled or invented property:** `pageTransition.stylex.ts` uses the exact camelCase form of `view-transition-class`.
- **StyleX drops or rejects the key:** `pageTransition.test.ts` and `packages/ui/src/utils/tests/compileStylexCode.util.ts` show the real plugin keeping the dynamic value. That unit test does not assert the `view-transition-class` declaration itself, but the 480 ms expectation in `apps/showcase/e2e/page-transition.spec.ts` does depend on it.
- **A caller passes an invalid class:** I searched all `.ts`, `.tsx`, `.mts` and `.mjs` files for `pageTransitionStyles`. The non-test callers are `apps/showcase/src/root/Root.layout.tsx` and `apps/showcase/src/routes/swatches/swatches.stylex.ts`, whose hooks are used in `SwatchLink.component.tsx`, `Swatches.component.tsx` and `swatch-detail/SwatchDetail.component.tsx`. They supply at most a name. A bad name would affect line 46, which is not flagged.
- **The style never reaches its element:** `packages/ui/src/components/AppDocument/AppDocument.component.tsx:28` applies `customStylex` to `<html>` through `stylex.props`, and the swatch components apply their hooks the same way.
- **Another style in the same call overrides the key:** a search of the repository for `viewTransitionClass` and `view-transition-class` found it set as a style key only on line 45. The swatch styles composed with it do not set it.
- **Reduced motion is lost:** the key carries only a class name. Durations are multiplied by `pageTransitionVars.motion`, which is `0` by default. `pageTransition.test.ts` and the reduced-motion case in `page-transition.spec.ts` both cover this.
- **An unsupported browser breaks:** a browser ignores a declaration it does not know. `page-transition.spec.ts` also covers navigation with `startViewTransition` removed.
- **An allowed spelling exists, so the code should change:** `view-transition-class` is not a shorthand, so there are no longhands to use instead. `viewTransitionName` does a different job. The rule is enabled without options in `packages/vite-configs/src/eslint.custom-rules.shared.config.mjs:262`, so the repository has not chosen to ban this key.
