---
'@lcabrera/ui': patch
---

`ErrorDescriptive`'s warning badge now sits at `(240,70)` in the illustration's view box and bounces in place. A translate on an outer group places it, and the bounce animation runs on an inner group with `transform-box: fill-box` and `transform-origin: center`, so the CSS transform no longer replaces the placement and the badge no longer bounces clipped at the top-left corner. The badge is filled with the `warning` colour token and its `!` with `warningText`, so the mark shows against the badge. Under `prefers-reduced-motion: reduce` it still stays at `(240,70)`.
