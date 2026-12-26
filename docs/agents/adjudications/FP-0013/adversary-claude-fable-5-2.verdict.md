REAL

Evidence:

- `packages/ui/src/components/Agenda/Agenda.stylex.ts:129` declares `positionAnchor: 'auto'` in `agendaStyles.details` with no suppression directive, and `packages/vite-configs/src/eslint.custom-rules.shared.config.mjs:262` sets `@stylexjs/valid-styles` to `error` with no options. So the report is a live, unsuppressed lint error.
- The rule does not accept this key in this repository: `packages/ui/src/components/Tooltip/TooltipContent/TooltipContent.stylex.ts:17-18` carries a suppression for the same `positionAnchor` key. `docs/agents/public-package-suppressions.json:244-249` records that deleting those directives produces real eslint errors.
- The design record for this exact code says the property should not be there. `docs/decisions/ADR-195-an-agenda-anchors-its-event-details-through-the-popovers-source.md:31-43` rejects any `position-anchor` style on the popover because it would mean a new suppression in a public package. Lines 52-58 state the chosen design: `showPopover({ source })` makes the block the implicit anchor, so `anchor()` resolves "with no anchor name".
- The component implements that design: `packages/ui/src/components/Agenda/AgendaEventDetails/AgendaEventDetails.component.tsx:45` calls `popover?.showPopover({ source: anchor })`, and `agendaStyles.details` is applied only there (line 60).
- Nothing depends on the declaration: a repo-wide search for `positionAnchor|position-anchor` finds no test or other consumer of the Agenda line, and `Agenda.test.tsx` only stubs `showPopover`/`hidePopover`.
- The precedent for dismissing this rule does not carry over. FP-0009, FP-0010 and FP-0011 covered keys with no rule-clean alternative (`animationRange`, `viewTransitionClass`). Here the alternative is to omit the key, which is what ADR-195 chose.
- No suppression ledger entry exists for any Agenda file in `docs/agents/public-package-suppressions.json`.
- One thing I could not check in a read-only tree: whether a target browser needs the explicit `auto` for `anchor()` to resolve against the popover's source. From memory of the CSS spec, `auto` is the initial value, which makes the line redundant, but I did not confirm this against a browser. If it turns out to be needed, the finding is still real: the line would then need a suppression, a ledger entry and an amendment to ADR-195, none of which exist.

Fix: Delete line 129 (`positionAnchor: 'auto',`) from the `details` style in `packages/ui/src/components/Agenda/Agenda.stylex.ts`, leaving `positionTryFallbacks` and the `anchor()` insets as they are. The popover is then anchored only through `showPopover({ source: anchor })`, as ADR-195 decides, with no suppression needed.
