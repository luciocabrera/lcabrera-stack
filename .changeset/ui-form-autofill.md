---
'@lcabrera/ui': patch
---

A `Form` field no longer tells the browser that it takes a one-time code. Without `autoComplete`, a `text`, `email`, `tel`, `number` or `currency` field now renders `autocomplete="off"`, and a `password` field renders `new-password`, because browsers fill saved passwords in spite of `off`. These fields still ask password managers to skip them, and a `textarea` still renders no hint. Browsers may offer a saved address or contact on a field they recognize as one, because some of them do so in spite of `off`.

To have another value, set `autoComplete` on a text field: `current-password` on the password of a sign-in form, where `new-password` can make the browser suggest a new one, or `one-time-code` on a field that does take a code. `number` and `currency` fields take no `autoComplete`.
