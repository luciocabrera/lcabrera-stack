---
'@lcabrera/ui': patch
---

The knob of a `ToggleSwitch`, and of a `boolean` field with `variant: 'toggle'`, can be seen in every theme, off and on. It was drawn in `surfacePrimary`, almost the colour of its track. When off, the knob is now `textSecondary`. When on, the track is now `brandSecondary` instead of `brandPrimary`, with the knob in `brandSecondaryText` and the check icon in `brandSecondary`. These are the fill and text colours of the primary button, a pair a theme already keeps readable, so the track of a switch that is on changes colour in the built-in themes too. `customStylex` still wins over the track.
