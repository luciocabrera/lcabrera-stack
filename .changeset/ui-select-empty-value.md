---
'@lcabrera/ui': minor
---

A single select treats an option whose value is an empty string like every other option. A `Form` select shows its label and posts the field with an empty value, also when the form starts with no value for it. Before, it showed the placeholder and posted nothing. A `Form` select without such an option does not change, and a `required` one still reports an empty value as missing.

**Breaking:** picking such an option in a `VirtualSelect` with `mode='single'` now calls `onChange` with `['']`, where it was `[]`. `[]` now only means that the selection was cleared. What an app must change, if it offers an option with an empty value:

- A handler that reads `[]`, or `selected.length === 0`, as that option has to accept `['']` too. `selected[0] ?? ''` gives the same result as before.
- With a `name`, the select posts one empty value for that option once the app keeps `['']` as `selected`. A server that read a missing field as that option has to accept an empty one too.
- The same goes for the action of a `Form` with such a select: the field is now in the form data, with an empty value.
