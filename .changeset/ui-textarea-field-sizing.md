---
'@lcabrera/ui': minor
---

`Textarea` grows with its text instead of scrolling inside a fixed height. It starts `rows` lines tall, two when `rows` is unset, and grows up to `maxRows` lines, a new prop that defaults to 20, before it scrolls; when `rows` is larger than `maxRows`, `rows` wins. The growth is `field-sizing: content` with a `min-block-size` and a `max-block-size` that add the `size`'s block padding and the border to the line counts, so an empty field is as tall as before at every `size`. A browser without `field-sizing` keeps the fixed height `rows` gives. Dragging the resize handle now stops at the `maxRows` height and at the `rows` height, where before it had neither limit. A `customStylex` that sets `height` still fixes the height, and one that sets `minBlockSize` or `maxBlockSize` replaces the line-based bounds.
