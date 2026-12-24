---
'@lcabrera/ui': patch
---

`ErrorDescriptive`'s warning badge now renders on the top-left corner of the illustration's laptop and bounces in place. It used to bounce clipped at the illustration's top-left corner. The badge is now filled with the `warning` colour token and its `!` with `warningText`, so the mark is visible. It no longer inherits `currentColor`, so unlike the rest of the illustration it does not follow the surrounding text colour. Under `prefers-reduced-motion: reduce` it still stays in place.
