---
'@lcabrera/ui': minor
---

The primary `Button` now paints its `brandSecondary` fill under the gradient
overlay. Before, the fill was replaced by a transparent background, so the only
colour came from the overlay: a theme that set `gradientOpacitySecondary` to `0`
got a see-through button with `brandSecondaryText` on the page, and a theme could
not make the primary button its brand colour.

The overlay now decorates the fill. It screens only the gradient over
`brandSecondary`, without the page colour under it, so the default primary
button is a deeper blue-violet than before in the light theme and a lighter one
in the dark theme. At `gradientOpacitySecondary: '0'` it is a plain
`brandSecondary` button. A `customStylex` background on a primary button now
applies instead of being replaced.
