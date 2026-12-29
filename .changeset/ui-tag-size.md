---
'@lcabrera/ui': minor
---

A `Tag` is as wide as its label. Before, tags in a flex row grew to fill it, so a row of read-only labels had uneven widths. `Tag` also takes `customStylex`, applied after its own styles: pass `flexGrow: 1` where you want the old growing tags. The chips in a `VirtualSelect` still share its width.
