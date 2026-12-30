---
'@lcabrera/ui': minor
---

A `Table` that holds all its rows ignores accents in a text filter, so a search for `maria` finds `María`. This changes which rows "contains", "starts with", "ends with" and "does not contain" show in existing tables. "Equals" and "does not equal" still compare the exact text. Set `isAccentSensitive` on a column to keep the old search there.
