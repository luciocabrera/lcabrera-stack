---
governs:
  - ui
---

# ADR-201 — Render a form's closed tabs from the start

**Status:** Accepted

- **Date:** 2026-12-27
- **Issue:** #2237
- **Relates to:** #1791, #1728, [ADR-181](./ADR-181-a-form-s-root-tab-panels-share-the-strip-s-edges-through-a-private-tabs-context.md)

## Context

`Tabs` wraps each panel in React's `<Activity>`. A hidden `<Activity>` is left
out of the server's HTML, and the browser renders it at low priority, after the
page has become interactive. For most tabs that is the point: a closed panel
costs nothing until there is time for it.

A form submits what is in the document. Until its closed panels were rendered,
a tabbed `Form` submitted only the fields of its open tab. The action then
refused filled fields as empty, or stored nothing for an optional one. Since
#1791 an edit form can also be submitted before it hydrates, so the gap starts
with the first paint.

## Options considered

1. **Hold the submission until every panel has rendered.** Rejected: it does
   nothing for a native submission before hydration.
2. **Hide a form's closed panels with CSS alone, without `<Activity>`.**
   Rejected: a field takes the focus from an effect that runs when its panel is
   shown. When the application controls the open tab, the panel is still closed
   when a failed submit names the field, and the effect would not run again.
3. **Render every closed panel in every `Tabs` this way.** Rejected: closed
   panels outside a form would run their effects and add to the HTML of every
   page for no gain.
4. **A public prop on `Tabs`.** Rejected for now: `Form` is the only caller, and
   a published prop cannot be taken back.
5. **Keep `<Activity>`, and hide a form's closed panel only after it has
   mounted.** Chosen.

## Decision

- `Tabs/contexts/TabsCompletePanelsContext` is a private boolean context,
  `false` by default. `FormFieldTabs` provides `true`. It is not reset below, so
  a `Tabs` inside a form's field follows it too.
- Under it, `TabsPanelActivity` starts a closed panel as a visible `<Activity>` and
  switches it to hidden once its content has mounted.
- A closed panel has the `hidden` attribute and `display: none` in every `Tabs`,
  so it never shows during that first render.

## Consequences

- The fields of every tab are in the server's HTML and in the first render in
  the browser.
- A form with many tabs sends more HTML and renders all of its fields at once.
- The effects of a closed tab's fields run once and are cleaned up when the
  panel is hidden. They run again when the tab opens, as before.
- After the first render nothing changes: a closed panel keeps its state, and an
  error in it still opens it and takes the focus.
- `Tabs` that an application puts around a form's fields by hand, outside
  `Form`'s own `tab` node, still render their closed panels late.
