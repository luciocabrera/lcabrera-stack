---
governs:
  - ui
---

# ADR-171 — Stick a Form's footer, and clip the fields under it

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
the nearest scroll container while the rest of the form is in view, and does
nothing where the row already sits at that edge. Then the fields scroll under
the row, and something has to stop them showing through it.

The obvious answer is to paint the row. It cannot match the surface under the
form. The surfaces a form sits on are translucent or layered: the glass
`SidePanel` and `Modal` show a blurred copy of what is behind them, and the
`AppShell` content area shows the app background's gradient through it. An
opaque row is one flat colour, so it shows as a band. A row that repeats the
glass recipe (the same fill and backdrop filter) does not match either:
`backdrop-filter` reads only up to the nearest backdrop root, and the glass
surface is that root, so the row blurs the fields under it and never the page
behind the panel. The fields stay visible through it as a smear.

Keyboard focus is the other cost. Moving focus scrolls a control to the bottom
edge of its scroll container, which is now behind the row.

## Decision

The row paints nothing. The fields are clipped where the row begins, so the
surface under the form shows through the row unchanged.

- `FormFooterActions` wraps the action row in `styles.sticky`:
  `inset-block-end: 0`, and a `position` read from
  `formFooterVars.position`. The row itself has no background, as before this
  decision.
- The root fields list (`FormFieldsList.stylex` → `region`) runs a
  scroll-driven animation of its own `clip-path`. Its timeline is a `view()`
  timeline of the list in the nearest scroll container, with the insets
  `calc(100% - F + 1px)` at the start and `calc(F - 1px)` at the end, where
  `F` is the footer's block size. That leaves a visibility range of zero
  height one pixel below the line where a stuck footer begins. The default
  `cover` range then runs from the list's top edge crossing that line to its
  bottom edge crossing it, a scroll distance equal to the list's height, and
  the keyframes move the clip's bottom inset from `calc(100% + 1px)` to `1px`
  over it. With `linear` timing the clip follows the line exactly. The fill
  mode is `backwards`: before the range the list is fully clipped, and after
  it the animation has no effect and the list is not clipped at all. The
  other three insets are `-100vmax`, so focus rings that overflow the list
  are kept.
- The one pixel keeps a capped host out of the range. There the fields end
  exactly where the footer begins, so the list's bottom edge sits on the line
  and a scroll timeline counts that position as inside its range. A clip at
  the list's own bottom edge still changed pixels where the list meets the
  footer.
- The footer is pinned, and the list clipped, only while the end of the form
  is below the fold. Both a clipped element and a sticky one are stacking
  contexts, and in Chromium an element carrying a `clip-path` animation is one
  even when the animation has no effect. A stacking context changes how its
  content composites with what is painted around it. `AppBackground`'s
  gradient overlay is an absolutely positioned layer that blends over in-flow
  content, so under it, with no `AppDotted` in between, a form that never
  needs to stick rendered differently from before. `FormBody` therefore puts
  a zero-height element after the footer and watches it with an
  `IntersectionObserver` (`useIsFormEndBelowFold`), rooted at the nearest
  scroll container. While that element is hidden below that container's
  bottom edge, less 64 pixels, the form carries `styles.pinnedFooter`, which
  sets `formFooterVars.position` to `sticky` and `formFooterVars.fieldsAnimation`
  to the clip keyframes. Otherwise both variables keep their defaults,
  `static` and `none`, and the form renders exactly as before this decision.
  The 64 pixels pin the footer before it reaches the edge, so the observer's
  delay does not show as the footer sliding past the edge and snapping back.
  The state is first read in a layout effect, so the first paint has it.
- `F` comes from `useFooterBlockSize` in `FormBody`. It reads the footer's
  `offsetHeight` in a layout effect, so the first paint already has it, then
  follows the footer's border-box block size through a `ResizeObserver`.
  `FormBody` hands it to the fields through the `formFooterVars.blockSize`
  variable it sets on the `<form>`.
- The sticky position and the whole animation sit behind
  `@supports (animation-timeline: view()) and (container-type: scroll-state)`.
  The animation needs only the first half. The second half keeps the change
  to the engine it was measured in, Chromium: Firefox and Safari had no
  `scroll-state` queries when this was decided. A browser outside the
  condition renders the form exactly as before this decision, with the row
  after the last field.
- `FormBody` handles `focus` on the `<form>`, only while the form is pinned.
  One frame after a control before the footer receives focus, it takes the
  control's bottom edge, cut off at the bottom of any ancestor inside the form
  whose overflow is not `visible` (`getVisibleBottom`). If that edge is below
  the footer's top edge, it scrolls the control to the middle of its scroll
  container. A control inside a popover or a `dialog` within the form is not scrolled: such
  a layer floats over the form, out of its scroll flow, and places itself.
  `VirtualSelect`'s list is one, and its search box takes focus with
  `preventScroll` when the list opens.

- `isFooterPinned={false}` on `Form` leaves the footer in the flow: the pinned
  styles are never set, and focus is left to the browser. The default stays
  pinned.

## Consequences

- A stuck footer looks like the surface under the form, glass or not, light or
  dark, because it paints nothing, and no field shows through it, because no
  field paints below the line.
- A form whose end is in view renders exactly as before this decision, in any
  host. While a form is pinned, its fields and footer are stacking contexts.
  Under `AppBackground` with no `AppDotted` in between, that lifts them above
  the background's overlay, so they do not take its tint while pinned. Inside
  `AppShell`, `AppDotted` is already a stacking context, and nothing changes.
- Pinning is script: one `IntersectionObserver` per form, which fires only when
  the end of the form crosses the fold.
- Where the condition holds, an application can drop the height cap it used to
  keep the buttons visible. The page's own scroll container is then the only
  one.
- In a host that caps the form, nothing changes in any browser.
- A form inside a scrolling container that does not cap it, such as
  `SidePanelBody`, now keeps its buttons at that container's bottom edge,
  where the condition holds.
- Browsers outside the condition (Firefox and Safari when this was decided)
  keep the footer in the flow. An application that drops its height cap gets
  sticky buttons only where the condition holds, and below-the-fold buttons
  elsewhere. Dropping the `scroll-state` half of the condition is the whole
  change once the clip has been measured in another engine.
- While the clip is active, the list is its own stacking context, so field
  content cannot rise above the footer with `z-index`. An overlay that has to
  escape the form uses the top layer, as `VirtualSelect`'s list already does.
- The footer's block size and whether the form's end is below the fold are
  script, read once before the first paint and kept current by a
  `ResizeObserver` and an `IntersectionObserver`. The clip itself is CSS and
  moves with the scroll.
- The reveal on focus is script. It runs only while the form is pinned, and
  only for a control whose visible part the footer covers. A capped host can
  be pinned, by the 64 px margin, but its fields region scrolls and ends where
  the footer begins, so nothing there is covered. In a browser outside the
  condition the footer stays after the last field. A field in either is
  scrolled exactly as the browser scrolls it, including a control taller than
  the region, which the browser aligns by its top edge.

- The clean edge above a pinned footer makes a form look finished there, so a
  field just below it can go unseen. A form that ends with a required field,
  such as a consent checkbox, turns the pinning off with `isFooterPinned`
  (issue #2179).

## Alternatives considered

- **Show a sign above the pinned footer while fields are hidden under it.**
  Rejected for now: the footer paints no background, so a fade has no colour to
  fade to, and an arrow is one more thing for every form to carry. The option
  changes only the form that asks for it.

- **Paint the row with the theme's primary background while it is stuck.**
  This was the first version, behind a `scroll-state(stuck: block-end)` query.
  Rejected: inside a glass `SidePanel` the row is a band of a different, opaque
  colour, and in the `AppShell` content area it covers the background gradient
  with a flat one.
- **Let each surface set the colour the row paints, through a custom
  property.** Rejected: a translucent surface has no single colour. What the
  panel looks like depends on what is behind it, which the row cannot know.
- **Repeat the surface's glass recipe on the row.** Rejected: the row's
  backdrop stops at the glass surface, which is a backdrop root, so the row
  comes out lighter or darker than the panel and the fields show through it
  blurred.
- **Erase the backdrop under the row with `backdrop-filter: opacity(0)`.**
  Rejected: the filtered backdrop is drawn over the original, not in place of
  it, so nothing is erased.
- **Clip the fields from script on every scroll.** Rejected: a scroll event
  is handled on the main thread after the compositor has scrolled, so the clip
  could trail the footer while scrolling, and it adds a listener per form. The
  scroll-driven animation needs neither.
- **A named range (`animation-range: entry-crossing`) instead of the zero-height
  visibility range.** Rejected: the StyleX lint plugin does not accept
  `animation-range`, and the insets give the same range with the default
  `cover`.
- **Keep the footer sticky and the animation on at all times.** This was the
  round before. Rejected: the stacking contexts they create changed the pixels
  of every form under a bare `AppBackground`, including one that never
  sticks.
- **Give the clipped list a negative `z-index`, to keep it under the
  background's overlay.** Rejected: a host's own block with a background,
  between the form and the nearest stacking context, would then paint over
  the fields.
- **Gate on `animation-timeline: view()` alone.** Rejected for now: it would
  turn the change on in Safari, which was not available to measure it in.
- **`scroll-padding-block-end` on the scroll container.** Rejected: the scroll
  container belongs to the host (the document, the shell's scroll area, a
  panel body), not to the form.
- **`scroll-margin-block-end` on each control.** Rejected: the controls come
  from several components and from `renderField`, so the form cannot reach all
  of them.

## References

- Issue #1954
- Issue #2179, the option to turn the pinning off
- `packages/ui/src/components/Form/ARCHITECTURE.md` → Layout
