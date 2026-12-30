---
'@lcabrera/ui': minor
---

A grouped `Table` can leave out a subtotal with one group under it, which repeats that group's figures: `hasSingleRowSubtotals: false` in the table's `meta`, in both layouts and on cards. The grand total always stays and shares do not change. A table that starts folded now hides a row only under a folded group that has a row of its own. Unset, every subtotal shows.
