---
'@lcabrera/ui': patch
---

`Table` no longer calls a column's `render` for its loading rows, whose fields are all empty text. A `render` that read another type, such as `row.tags.join(', ')`, threw while the data was pending, and a server-rendered page answered 500. Real rows keep their `render` during a reload.
