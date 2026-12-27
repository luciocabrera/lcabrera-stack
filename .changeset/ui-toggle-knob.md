---
'@lcabrera/ui': patch
---

The knob of a `ToggleSwitch`, and of a `boolean` field with `variant: 'toggle'`, can be seen in the light and the dark theme, off and on. It was drawn in `surfacePrimary`, almost the colour of its track. It is now `textSecondary` when off and `brandPrimaryText` when on, and its check icon is `textInverse`. A custom theme that sets a light `brandPrimaryText` needs a dark `textInverse` for the icon to show.
