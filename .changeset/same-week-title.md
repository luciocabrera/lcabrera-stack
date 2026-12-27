---
'@lcabrera/utils': patch
'@lcabrera/ui': patch
---

`toSameDateText` writes two days of one month in day-first English as `18–24 January 2027`, without spaces around the dash, whichever way the engine spells it. The title of an `Agenda` week inside one month therefore no longer differs between the server and WebKit, which made React report a hydration mismatch and draw the page again.
