---
'@lcabrera/ui': patch
---

`Form`: Cancel no longer asks "Discard changes?" when the form has `shouldAskBeforeLeaving={false}`. It leaves at once, like a link or the back button. If another form on the page does ask and has edits, the question about that form still comes.
