---
'@lcabrera/ui': patch
---

"Close drawer" (×) closes a pinned settings panel of a `Table`, of the table or of a column. It did nothing before. Choices that were not accepted are dropped, and the pin is kept, so the panel opens pinned the next time. The focus goes to the button that opens the panel. "Accept" and "Cancel" still leave a pinned panel open.
