---
'@lcabrera/ui': patch
---

On a touch screen (`pointer: coarse`) the text of every form field, native select, table filter and list search is at least 16px, so Safari on an iPhone no longer zooms into the page when one gets the focus. This covers every `size` of `TextInput`, `Textarea` and `Select`, and the button of `FileInput`, which uses the same sizes. With a mouse nothing changes. The size still follows `fontSizeSm` when a typography theme sets it above 16px, and a `fontSize` in `customStylex` still wins, so a control that sets a smaller one there keeps it. A date range in a table filter takes two lines on a touch screen too narrow for one. A `Select` with no `size` has less block padding there, because a native select cuts its text at its padding.
