---
'@lcabrera/ui': patch
---

`Form`: the fields list reserves no scroll bar gutter until its content has overflowed. In a page, or in a height-capped host that has not reached its cap, the fields now end where the footer's rule and last button end, on platforms whose scroll bars take space too. Once the list has overflowed it reserves the gutter on the inline end edge and keeps it while mounted, so the bar coming and going never resizes the fields. The server renders no gutter.
