---
'@lcabrera/ui': patch
---

A `Form` with unsaved changes in a closed tab of `Tabs` asks "Discard changes?" before a navigation or a reload loses them. The question that came with 0.47.0 missed it: it was asked only while the form's own tab was open. Several forms in the tabs of one page ask one question together.

A `currency` field that starts empty and is typed in and emptied again no longer counts as a change, as a `number` field already did not.
