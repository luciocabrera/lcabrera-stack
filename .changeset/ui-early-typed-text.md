---
'@lcabrera/ui': patch
---

`Form` keeps what a reader enters before the page's scripts load. Text, textarea, number, currency, date, checkbox, toggle and radio fields now take over what their control holds when the form hydrates. Before, the form did not know about it: a filled required field was reported as empty, and the text could disappear. `onValuesChange` is called for each field taken over.
