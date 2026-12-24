---
governs:
  - ui
---

# ADR-170 — A dialog side panel opts into light dismiss with a boolean, and backs `closedby` with a pointer fallback

**Status:** Accepted, amended 2026-12-24 for the fallback's `cancel` and Escape ([#1984](https://github.com/luciocabrera/lcabrera-stack/issues/1984))

## Context

A dialog `SidePanel` closed on Escape and on its close button, and nothing
else. A press on the backdrop, or on the page beside a panel opened without an
overlay, did nothing.

`SidePanelProps` already extends the `<dialog>` element's props, so a caller
could pass `closedby="any"` and get light dismiss where the browser implements
the attribute. Safari does not implement it. There the attribute is inert and
the panel stays open, so the spread prop is a feature that works in some of the
browsers the package supports and silently not in the rest.

The panel already has one close path: the native `close` event, which Escape,
`dialog.close()` and the browser's own light dismiss all end in, and which the
panel forwards to `onClose`.

## Options considered

1. **Document `closedby` as the option and add the fallback when it is
   `'any'`.** Rejected. The attribute has three values, and only one of them
   asks for the fallback, so the panel would carry behaviour keyed on one value
   of a native attribute. `closedby="none"` would then read as "the panel
   cannot be closed" while Escape still closes it in Safari, which ignores the
   attribute. A caller reading the prop cannot tell which of those the panel
   promises.
2. **`isLightDismiss`, a boolean the panel owns.** Chosen. It names the
   capability and leaves the mechanism to the panel: the attribute where the
   browser has it, the pointer fallback where it does not. It is spelled like
   the panel's other switches (`isPinned`, `isResizable`).
3. **Turn light dismiss on by default.** Rejected. It changes how every
   existing panel behaves, and a panel that stages changes until Accept would
   lose them on a stray click.

## Decision

`SidePanel` takes `isLightDismiss`, `false` by default. When it is `true`, a
dialog panel renders `closedby="any"` after the spread props, so it wins over a
`closedby` the caller passed. `useSidePanelLightDismiss` adds the fallback where
the dialog has no `closedBy` property. It listens for `pointerdown` and
`pointerup` on the dialog's document in the capture phase. When both land
outside the dialog, it dispatches a cancelable `cancel` on the dialog and calls
`close()` only if nothing prevented it. That is the order the browser follows
for `closedby="any"`, so an `onCancel` that calls `preventDefault()` keeps the
panel open on both paths. A pinned panel ignores the prop.

"Outside" is decided the way the browser decides it. A target that is not the
dialog and not inside it is outside. A target that is the dialog itself is the
backdrop or the dialog's own padding, and the pointer position against the
dialog's rectangle tells the two apart (`isPointOutsideRect`). A press that
starts inside and is released outside does not close the panel, and neither
does the reverse.

The listeners exist only while the panel is open and the prop is set. The
fallback closes through `close()`, so it reaches `onClose` through the same
`close` event Escape does.

### Escape on a panel without an overlay closes it on both paths

`closedby="any"` covers close requests as well as light dismiss, and it does so
for a dialog opened with `show()` too. Where the attribute is native, Escape
therefore closes a panel opened without an overlay, which it does not do without
the attribute. Two answers were open: close on both paths, or close on neither.
Closing on neither would mean taking Escape away from the native path, which the
panel can only do by intercepting a key the browser already handles. The
panel follows the platform instead, so the fallback closes too.

Without `closedby`, the browser still handles Escape on a dialog opened with
`showModal()`, so the hook adds its Escape listener only to a panel shown
without an overlay. It follows what Chromium does natively, measured in
headless Chromium on the `closedby="any"` path:

- a `keydown` that some handler prevents does not close the panel;
- a `keydown` that a handler only stops from propagating still closes it;
- the close fires a cancelable `cancel` first, and preventing that keeps the
  panel open.

To read whether the `keydown` was prevented, the hook has to wait until every
handler has run. It listens in the capture phase, so that stopping
propagation cannot hide the key from it, and decides in a task queued after the
dispatch, checking `defaultPrevented` there.

`Modal` does not share the hook. It has no light-dismiss option, and adding
one is a separate decision. The hook takes only a dialog ref and boolean flags,
so it can move to `src/hooks/` once a second component needs it.

## Consequences

- A panel that opts in closes on an outside press through the attribute in a
  browser that implements `closedby`, and through the fallback in one that does
  not, which today is Safari. The fallback was checked in Chromium with the
  attribute and the property removed, not in Safari itself.
- The fallback listens in the capture phase so that a page handler which stops
  propagation cannot keep the panel open, which is what the native behaviour
  does. The cost is a second listener pair on the document while the panel is
  open.
- Both paths fire `cancel` before `close`, for an outside press and for
  Escape, and `preventDefault()` on it keeps the panel open on both. The
  fallback's `cancel` is always cancelable. The browser makes an Escape `cancel`
  cancelable only when the page has history-action user activation, so a
  repeated Escape with no click in between can close the native panel
  where the fallback would still let `onCancel` keep it open.
- A panel without `isLightDismiss` is untouched: Escape does not close one shown
  without an overlay, on either path, and it closes one shown with an overlay,
  as the browser does by default.
- The fallback's Escape runs one task after the `keydown`, not during its
  default action, so `cancel` and `close` arrive a task later than they would
  natively.
- Each fallback panel listens for Escape on its own. Natively only the topmost
  dialog takes the close request, so with two panels open, or a modal dialog
  over a panel shown without an overlay, one Escape closes one dialog. On the
  fallback it can close the panel as well.
- A caller that passed `closedby` through the spread props keeps that
  behaviour without the fallback, as before, unless it also sets
  `isLightDismiss`.
- When a browser without `closedby` adds it, the hook attaches nothing there,
  with no change on the caller's side.

## References

- Issue [#1960](https://github.com/luciocabrera/lcabrera-stack/issues/1960)
- Issue [#1984](https://github.com/luciocabrera/lcabrera-stack/issues/1984), the
  fallback's `cancel` and Escape
- HTML Standard, the dialog `closedby` attribute and the light dismiss steps
