---
'@lcabrera/ui': patch
---

After Back or Forward, `AppShell` returns to the saved position also in a list that loads its rows page by page. It moves down as the pages load again, and stops as soon as the reader scrolls or does something else. Before, the page stayed at the end of the first rows, far above the row the reader came from.
