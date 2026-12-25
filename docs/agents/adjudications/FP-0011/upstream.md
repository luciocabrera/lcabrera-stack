# Draft: eslint reports @stylexjs/valid-styles on code it should not

> Not posted. Nothing here goes to the analyzer's tracker without the repository owner's explicit yes.

## The finding

```json
[
  {
    "ruleId": "@stylexjs/valid-styles",
    "severity": 2,
    "message": "This is not a key that is allowed by stylex",
    "line": 45,
    "column": 5,
    "endLine": 45,
    "endColumn": 24
  }
]
```

## The code

```
   35  });
   36
   37  const stillElement = stylex.viewTransitionClass({
   38    group: { animationName: 'none' },
   39    new: { animationName: 'none' },
   40    old: { display: 'none' },
   41  });
   42
   43  const hooks = stylex.create({
   44    element: (name: string, transitionClass: string) => ({
   45      viewTransitionClass: transitionClass,
   46      viewTransitionName: name,
   47    }),
   48  });
   49
   50  export const pageTransitionStyles = {
   51    root: hooks.element('root', page),
   52    shared: (name: string) => hooks.element(name, sharedElement),
   53    still: (name: string) => hooks.element(name, stillElement),
   54  } as const;
   55
```

## Why it is a false positive

### judge (claude-sonnet-5-6)

- **What is flagged:** line 45, columns 5–24, of `pageTransition.stylex.ts` covers exactly the key `viewTransitionClass`. The message says StyleX does not allow that key. `viewTransitionName` on line 46 is not reported.
- **What the rule protects against:** `valid-styles` catches keys or values in `stylex.create` that are not real CSS or that StyleX cannot compile, so the style would be silently lost or wrong.
- **The property is real CSS:** `viewTransitionClass` is `view-transition-class`, from CSS View Transitions Level 2. It is the property that makes the `::view-transition-*(*.class)` selectors match.
- **The value is right:** `hooks.element` receives only `page`, `sharedElement` or `stillElement` (lines 51–53). All three come from `stylex.viewTransitionClass()`, StyleX's own API for producing such a class name.
- **StyleX carries it through:** `pageTransition.test.ts` compiles the module with `@stylexjs/unplugin`. It reads `--x-viewTransitionClass` from `stylex.props` and finds the matching `::view-transition-<part>(*.<class>){…}` rules.
- **It is needed at runtime:** `apps/showcase/e2e/page-transition.spec.ts` expects a 480ms duration on `::view-transition-group(swatch-cobalt)` and 250ms on the root. Those durations are set only through the class selectors, so they depend on this property reaching the element.
- **Limits of this check:** I could not run either test. The unit test does not assert the `view-transition-class:` declaration itself. The export has no `node_modules`, so I did not read the plugin's allowlist or the StyleX compiler. That the allowlist lacks this key is inferred from the finding, the valid CSS name and the unflagged sibling key.

### judge (claude-fable-5-2)

The rule's complaint is about the key only: `viewTransitionClass` at `packages/ui/src/design-system/tokens/pageTransition.stylex.ts:45` is "not a key that is allowed by stylex". The rule exists to stop misspelt or invented properties that StyleX would compile to dead CSS. This key is neither.

- **It is a real property.** `viewTransitionClass` is the camel-case form of the CSS `view-transition-class` property (View Transitions Level 2). It is the property that the `::view-transition-*(*.<class>)` selectors emitted by `stylex.viewTransitionClass` (lines 24–41 of the same file) match against.
- **The rule accepts its sibling.** `viewTransitionName` on line 46 is not reported, so the allowlist knows the feature and lacks only this one key.
- **The tree's tests assert that StyleX compiles it.** `packages/ui/src/design-system/tokens/pageTransition.test.ts` compiles the module through `@stylexjs/unplugin` (via `packages/ui/src/utils/tests/compileStylexCode.util.ts`). It reads the inline `--x-viewTransitionClass` value and requires the `::view-transition-group|old|new(*.<that class>)` rules to exist with the right declarations.
- **The tree's browser test asserts it takes effect.** `apps/showcase/e2e/page-transition.spec.ts` requires `::view-transition-group(swatch-cobalt)` to run for 480 ms and `::view-transition-new(root)` for 250 ms, and the header and other items not to animate. Those durations reach the pseudo-elements only through the class selectors, so they hold only if `view-transition-class` is actually applied.
- **The callers pass only compiler-made class names.** `hooks.element` is not exported, and its second argument is always `page`, `sharedElement` or `stillElement`. The consumers are `apps/showcase/src/root/Root.layout.tsx` and `apps/showcase/src/routes/swatches/swatches.stylex.ts`.
- **The repository already treats this as an allowlist gap.** FP-0009 (`animationRange` in `stickyHeader.stylex.ts`) and the anchor-positioning suppressions in `TooltipContent.stylex.ts` and `TooltipTrigger.stylex.ts` are the same situation. `packages/vite-configs/src/eslint.custom-rules.shared.config.mjs:262` enables the rule with no options, so nothing in the config extends the allowlist.
- **Limits of this review.** The export has no `node_modules`, so I could not read the plugin's allowlist or the installed StyleX compiler, and I could not run either test. The conclusion rests on what those tests assert, not on a run I observed.

### adversary (claude-opus-5-6)

Every attack failed. The rule guards against keys that are not real CSS properties, or that StyleX cannot turn into working styles, and `viewTransitionClass` is neither.

- **The flagged code.** `packages/ui/src/design-system/tokens/pageTransition.stylex.ts:45` sets `viewTransitionClass: transitionClass` in a dynamic `stylex.create` entry. The report objects only to the key, not to its value.
- **The property is real.** `view-transition-class` is defined in CSS View Transitions Level 2. It takes `none` or custom identifiers, and `::view-transition-group(*.name)` selectors match on it. This is from my knowledge of the spec, not from a file in the tree.
- **The value is the right kind.** `page`, `sharedElement` and `stillElement` (lines 24-41) are results of `stylex.viewTransitionClass(...)`, which generates class names for this property. `hooks` is not exported, so no caller can pass another class.
- **The styles depend on the key.** `packages/ui/src/design-system/tokens/pageTransition.test.ts` compiles the module with the real StyleX plugin. It uses the class held in `--x-viewTransitionClass` to find the matching `::view-transition-*` rules.
- **A browser test covers the result.** `apps/showcase/e2e/page-transition.spec.ts` expects 480 ms on `::view-transition-group(swatch-cobalt)`. That duration is set only in the `sharedElement` class, so it cannot apply unless line 45 produces a working declaration.
- **The repository has seen this gap before.** `docs/agents/public-package-suppressions.json` records the same rule lacking the CSS anchor positioning properties. `docs/agents/adjudications/FP-0009.json` records the owner's FALSE_POSITIVE ruling on `animationRange`. I treated these as context, not proof.
- **Not verified.** The export has no `node_modules`, so I could not read the plugin's allowlist or the compiler source. I read the tests but could not run them.
