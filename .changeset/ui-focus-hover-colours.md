---
'@lcabrera/ui': patch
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
- A focused `ToggleSwitch` has a 2px ring inside its edge, where it had a 1px line
  around it that a table settings row cut off.
- The components do not use the hover and active tokens themselves. Your own styles
  that use them now get a colour: a small step from the resting one, and a light
  tint for `brandPrimary` in the light theme, where the resting colour is
  transparent.
- Nothing changes in a control at rest.

If you pass `themeOverrides`, a token you name keeps your value, and one you leave
out now has a visible colour. Set `borderFocus` if blue does not suit your palette,
and set the hover and active tokens of every brand colour you changed. If you gave
`brandPrimaryTextActive` a colour through the CSS variable
`--brand-primary-text-active`, name the token in `themeOverrides` instead.
