---
governs:
  - ui
---

# ADR-171 — Stick a Form's footer, and paint it only while it is stuck

**Status:** Accepted

## Context

`Form` puts its action row after its fields. In a container that caps the
form's height, the fields region scrolls and the row stays at the bottom edge
(see the Layout section of `packages/ui/src/components/Form/ARCHITECTURE.md`).
In a container that does not cap it, the form is as tall as its fields, the
nearest scroll container scrolls the whole form, and the row sits below the
fold until the reader scrolls to the end. The only way to keep the buttons in
view was to cap the form's height, which adds a second scroll area next to the
one the page already has.

`position: sticky` with `inset-block-end: 0` keeps the row at the bottom edge of
the nearest scroll container while the rest of the form is in view, and is a
no-op where the row already sits at that edge. Three things come with it:

- The fields scroll under the row, so the row needs an opaque background, and
  any field content with a positive `z-index` (a currency symbol, a loading
  overlay, a custom field) has to stay below it.
- A host that caps the form is usually a glass surface (`Modal`, `SidePanel`),
  where an opaque row would show as a band of a different colour even though
  nothing scrolls under it.
- Moving focus with the keyboard scrolls a control to the bottom edge of its
  scroll container, which is now behind the row.

## Decision

- The footer sticks only in a browser that supports `scroll-state` container
  queries. Everything that differs from a footer in the flow sits behind
  `@supports (container-type: scroll-state)` or behind the query itself, so a
  browser without the query renders the form exactly as before this decision.
- `FormFooterActions` renders a wrapper (`styles.sticky`) around the action
  row: `position: sticky` under that `@supports` condition, plus
  `inset-block-end: 0` and `z-index: zIndex.base`, which do nothing on an
  element in the flow. The wrapper is a `scroll-state` query container named
  `form-footer`.
- The action row has no background by default. It paints
  `colors.backgroundPrimary` under
  `@container form-footer scroll-state(stuck: block-end)`, so only while it is
  stuck. A capped host, where it never sticks, sees no background.
- Under the same `@supports` condition, the root fields list carries
  `isolation: isolate` (`FormFieldsList.stylex` → `region`), so everything
  inside it shares one stacking context that the footer, coming later in the
  tree, paints over. The footer needs no `z-index` above the base layer.
- `FormBody` handles `focus` on the `<form>`. One frame after a control before
  the footer receives focus, if the control's bottom edge is below the footer's
  top edge, it scrolls the control to the middle of its scroll container.

## Consequences

- Where the query is supported, an application can drop the height cap it
  used to keep the buttons visible. The page's own scroll container is then
  the only one.
- In a host that caps the form, the footer's position and its pixels do not
  change in any browser.
- A browser without `scroll-state` queries (Firefox and Safari when this was
  decided) keeps the footer in the flow, after the last field, as before. An
  application that drops its height cap gets sticky buttons only where the
  query is supported, and below-the-fold buttons elsewhere.
- Where the query is supported, a form inside a scrolling container that does
  not cap it, such as `SidePanelBody`, now keeps its buttons at that
  container's bottom edge instead of after the last field.
- Where the query is supported, field content can no longer stack above
  anything outside the fields list with `z-index` alone. An overlay that has to escape the form has to use the
  top layer (a popover or a modal dialog), as `VirtualSelect`'s list already
  does.
- The reveal on focus is script. It runs only for a control the footer covers,
  which can only happen while the footer is stuck, so a field in a capped host
  or in a browser without the query is scrolled exactly as the browser
  scrolls it.

## Alternatives considered

- **Always paint the background.** Rejected: in a glass `Modal` or `SidePanel`
  the row would turn into an opaque band where nothing scrolls under it.
- **Stick everywhere, and paint the background by default with `transparent`
  under `not scroll-state(stuck: block-end)`.** This was the first version.
  Rejected: a browser without the query never matches the negated condition,
  so it painted the band on every glass host.
- **Stick everywhere, and paint the background only under the query.**
  Rejected: a browser without the query would let the fields show through a
  stuck row with no background. Buttons below the fold, as before, are better
  than buttons over unreadable fields.
- **Detect the stuck state with script (an `IntersectionObserver` and a class)
  for browsers without the query.** Rejected for now: an observer per form, and
  telling a stuck row from one that merely sits at its container's edge needs
  a sentinel element. The `@supports` gate costs nothing and needs no update
  when those browsers ship the query.
- **Raise the footer to `zIndex.sticky`.** Rejected: it still loses to field
  content above that value, and it would paint over a non-modal panel or other
  page chrome at the same level that comes earlier in the tree.
- **`scroll-padding-block-end` on the scroll container.** Rejected: the scroll
  container belongs to the host (the document, the shell's scroll area, a
  panel body), not to the form, and the footer's height is not a constant.
- **`scroll-margin-block-end` on each control.** Rejected: the controls come
  from several components and from `renderField`, so the form cannot reach all
  of them.

## References

- Issue #1954
- `packages/ui/src/components/Form/ARCHITECTURE.md` → Layout
