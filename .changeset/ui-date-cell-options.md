---
'@lcabrera/ui': patch
---

A date cell now uses the `timeZone` and `timeStyle` of its column's `format.date`. Before, both were accepted and ignored. With `timeZone` set, a server and a browser in different zones write the same day, and `timeStyle` adds the time after the day. The minimum and maximum of a date column in a grouped table follow them too, and so does the formatted value a custom cell renderer receives.

A column that already sets either option will look different after the upgrade. A column that sets neither is unchanged.
