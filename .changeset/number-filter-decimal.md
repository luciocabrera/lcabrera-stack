---
'@lcabrera/ui': minor
---

A `Table` number filter reads a decimal in the locale in use, so 45,5 in Spanish or Dutch filters by 45.5. Chrome used to drop the comma and the table filtered by 455. Text that is not a number no longer filters: the input is marked invalid and shows the new `filters.notANumber` translation. The inputs are text inputs now, so a test finds them by the `textbox` role and not by `spinbutton`.
