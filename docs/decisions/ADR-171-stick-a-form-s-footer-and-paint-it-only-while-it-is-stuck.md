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

- `FormFooterActions` renders a sticky wrapper (`styles.sticky`:
  `position: sticky`, `inset-block-end: 0`, `z-index: zIndex.base`) around the
  action row. The wrapper is a `scroll-state` query container named
  `form-footer`.
- The action row paints `colors.backgroundPrimary` by default and `transparent`
  under `@container form-footer not scroll-state(stuck: block-end)`. A browser
  that evaluates the query paints the row only while it is stuck. A browser
  that does not support it never matches the negated query, so it paints the
  row all the time, and the fields never show through.
- The root fields list carries `isolation: isolate` (`FormFieldsList.stylex` →
  `region`), so everything inside it shares one stacking context that the
  footer, coming later in the tree, paints over. The footer needs no `z-index`
  above the base layer.
- `FormBody` handles `focus` on the `<form>`. One frame after a control before
  the footer receives focus, if the control's bottom edge is below the footer's
  top edge, it scrolls the control to the middle of its scroll container.

## Consequences

- An application can drop the height cap it used to keep the buttons visible.
  The page's own scroll container is then the only one.
- In a host that caps the form, the footer's position and its pixels do not
  change in a browser that supports `scroll-state` queries. In one that does
  not, the footer paints the page background there too, which shows on a glass
  surface.
- A form inside a scrolling container that does not cap it, such as
  `SidePanelBody`, now keeps its buttons at that container's bottom edge
  instead of after the last field.
- Field content can no longer stack above anything outside the fields list
  with `z-index` alone. An overlay that has to escape the form has to use the
  top layer (a popover or a modal dialog), as `VirtualSelect`'s list already
  does.
- The reveal on focus is script. It runs only for a control the footer covers,
  so a field in a capped host is scrolled exactly as the browser scrolls it.

## Alternatives considered

- **Always paint the background.** Rejected: in a glass `Modal` or `SidePanel`
  the row would turn into an opaque band where nothing scrolls under it.
- **Gate `position: sticky` behind `@supports (container-type: scroll-state)`.**
  Rejected: a browser without the query would keep the buttons below the fold,
  so an application could not drop its height cap.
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
