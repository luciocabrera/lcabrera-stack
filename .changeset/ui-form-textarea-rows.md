---
'@lcabrera/ui': minor
---

A `Form` field of type `textarea` takes `rows`, the lines it starts at, and `maxRows`, the lines it grows to before it scrolls, and passes both to its `Textarea` unchanged. With `rows` set, the field drops the form's default starting height and starts at that many lines. Left out, the field renders as before: it starts at the form's default height and grows to the `Textarea`'s 20 lines. The `email`, `password` and `text` field types do not accept either prop.
