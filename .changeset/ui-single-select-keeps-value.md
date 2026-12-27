---
'@lcabrera/ui': minor
---

A single `VirtualSelect`, and so a `select` field of a `Form`, keeps its value when the option already chosen is clicked or tapped again. The click no longer clears the field; the list closes, as it did with Enter. Delete and Backspace still clear a single value. If you have an optional list with no empty option, add one, such as `{ label: 'None', value: '' }`: without a keyboard there is no other way to clear it now. `mode='multi'` is unchanged. A `VirtualList` with `hasCheckboxes={false}` follows the same rule: clicking its selected option calls `onChange` with that value instead of an empty list.
