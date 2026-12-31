---
governs:
  - ui
---

# ADR-181 — A form's root tab panels share the strip's edges, told through a private Tabs context

**Status:** Accepted

- **Date:** 2026-12-25
- **Issues:** #2020, the start edge of a form whose only node is a tab group; #2023, the scroll bar gutter of a tab panel that does not scroll
- **Changed by:** [ADR-220](./ADR-220-every-scroll-area-keeps-the-bar-s-room-on-both-edges-a-table-at-its-end.md), which keeps the bar's room on both edges, outside the strip's edge
- **Follows:** #2005, which put a tab group beside other root nodes on the strip's edge

## Context

A `Form` whose only root node is a `tab` group scrolls one level down, at the
`Tabs` scroll area (`TabsContent`), so that in a host with a fixed height the
tab strip stays in view while the fields scroll under it. Every other form
scrolls at its field list.

That scroll area made the form's layout differ from every other form's on both
inline edges:

- At the start, a `Tabs` panel insets its content by `spacing.sm`, and the
  footer took the same inset to line up with it. The tab strip has no inset, so
  the form had two start edges. Since #2005, a tab group beside other root
  nodes drops the inset, so the strip, the fields and the footer share the
  host's edge there, and the two layouts disagreed.
- At the end, `TabsContent` reserved `scrollbar-gutter: stable` from its first
  layout. On a page that scrolls by itself the area never scrolls, so on a
  platform whose scroll bars take space the content ended one bar's width
  before the strip and the footer. The field list reserves its gutter only once
  it has overflowed (`useHasOverflowed`), for the same reason.

A standalone `Tabs` with a fixed height still needs its gutter from the first
layout: without it, its content shifts sideways when a panel starts to
overflow. So the scroll area has to behave one way inside a form and another
way on its own, and `TabsContent` cannot tell the two apart from CSS. Nothing
in CSS says whether a box will ever be capped.

## Options considered

1. **Move the inset to the strip** (#2020's option b): keep the panels and the
   footer at `spacing.sm` and inset the strip to match. Rejected: the owner
   chose the strip's edge, and this would make a tab-only root differ from a
   mixed root, the disagreement #2020 is about.
2. **Scroll a tab-only root at the field list, like every other form**, and
   give its `Tabs` no scroll area. Both edges would then follow the list's
   rules with no change to `Tabs`. Rejected: in a host with a fixed height the
   tab strip would scroll away with the fields, a behaviour change neither
   issue asked for.
3. **A public `Tabs` prop for the gutter policy and the ring room.** Rejected:
   it grows the public surface of a published package for one internal caller,
   and a consumer has no use for it that `shouldFillHeight` and `hasPadding` do
   not already cover.
4. **A private context owned by `Tabs`.** Chosen.

## Decision

- `FormFieldTabs` passes `hasPadding: false` for every tab node in the root
  list, alone or beside other nodes, so the panel content starts on the strip's
  edge. `FormFooterActions` has no inline padding in any form; its `tabbed`
  style is gone.
- `Tabs/contexts/TabsSharedEdgesContext` is a boolean context, `false` by
  default and not exported from the package. `FormFieldTabs` provides `true`
  around the `Tabs` of a lone root tab node, the one whose scroll area it
  turns on with `shouldFillHeight`.
- Under it, `TabsContent`'s scroll area:
  - adds `styles.gutter` (`scrollbar-gutter: stable`) only once
    `useHasOverflowed` has seen it overflow, the field list's rule;
  - adds `styles.sharedEdges`, `spacing.xxs` of inline padding cancelled by an
    equal negative margin, so a focused field on the strip's edge has room for
    its ring, borrowed from the host as the field list's `styles.scroll` does.
- `TabsContent` provides `false` again around its panels, so a `Tabs` rendered
  inside a field reserves its gutter from the first layout, as a standalone one
  does.
- `useHasOverflowed` moves from the Form's `FormFieldsList` folder to
  `src/hooks/`, since `Tabs` now reads it too. It is not added to the hooks
  barrel.

## Consequences

- A tab-only root measures like a mixed root at the start edge, and like the
  field list at the end edge.
- A host that dropped its inline padding for a tab-only form, which the docs
  told a `Modal` host to do, now has the content on its own edge and a focus
  ring that overflows it by `spacing.xxs`. The host has to keep at least that
  much inline padding, the contract every other form already had. The
  changeset says so.
- The context is an implicit channel: a reader of `Tabs` does not see the
  behaviour from its props. It is kept to one scroll area by the reset in
  `TabsContent`, and its only provider is `FormFieldTabs`.
- The gutter inherits `useHasOverflowed`'s one resize: a panel that first fits
  and then overflows narrows by a bar's width once, when the bar first
  appears. CSS cannot tell a host that will scroll from one that will not, so
  no reservation avoids both that resize and the gap on a page.
- Under the context, the scroll area holds a `ResizeObserver` for as long as
  it is mounted. A standalone `Tabs` observes nothing.

## References

- #2020, #2023, #2005, #1971, #1957
- `packages/ui/src/components/Form/ARCHITECTURE.md` → Layout
- [ADR-171](./ADR-171-stick-a-form-s-footer-and-clip-the-fields-under-it.md), the sticky footer that both edges sit above
