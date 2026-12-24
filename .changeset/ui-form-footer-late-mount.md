---
'@lcabrera/ui': patch
---

A `Form` whose footer mounts after the form, for example one with `hasSubmit={false}`, no `cancelTo` and no `footerActions` that gains a footer action later, now reserves the footer's height, so the sticky footer no longer covers the last field. A footer that is removed returns the reserved space to 0, and one that comes back is measured and followed again. A form that mounts with its footer behaves as before.
