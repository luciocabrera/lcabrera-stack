---
'@lcabrera/ui': minor
---

The focus, hover and active colours of the built-in themes work.

`borderFocus`, `brandPrimaryHover`, `brandPrimaryActive`, `brandSecondaryHover`,
`brandSecondaryActive`, `errorHover`, `infoHover`, `successHover` and
`warningHover` held values no browser accepts, so every style that used one was
dropped. `brandPrimaryTextActive` had no value in the light theme. All ten are now
plain colours.

What you will see:

- A keyboard user gets a focus ring on buttons, navigation links, inputs, selects,
  table filters and chart points. It is blue in the light theme and light blue in
  the dark one. Most of these had no ring before.
- A focused text input has the ring with a mouse too, because browsers treat a text
  input that way. Its border used to turn to the text colour.
- The ring of a tab panel and of a heatmap axis link is inside the element, so it is
  no longer cut off.
- A focused `ToggleSwitch` has a 2px ring with a small gap around its track, where it
  had a 1px line that a table settings row cut off. Moving to a switch with the
  keyboard scrolls it fully into view.
- The content of a `DraggableList` row is cut off only at its sides, so a focus ring
  inside it shows whole. A label that is too long still ends in an ellipsis.
- The group around the filter buttons of a list (all, selected, unselected) no longer
  clips them and has no rounded corners of its own, so the ring of each button shows
  whole.
- The components do not use the hover and active tokens themselves. Your own styles
  that use them now get a colour: a small step from the resting one, and a light
  tint for `brandPrimary` in the light theme, where the resting colour is
  transparent.
- No control changes its colour or size at rest.

If you pass `themeOverrides`, a token you name keeps your value, and one you leave
out now has a visible colour. Set `borderFocus` if blue does not suit your palette,
and set the hover and active tokens of every brand colour you changed.

**If you set `--brand-primary-text-active`, change that.** The light theme read
`brandPrimaryTextActive` from this CSS variable, and no longer does. Pass the colour as
`brandPrimaryTextActive` in `themeOverrides` instead.
