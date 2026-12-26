---
'@lcabrera/ui': patch
---

`LineChart` writes the hour of a point's time as its locale does: `09:05` in Dutch, German or French, and still `9:05` in Spanish and `9:05 AM` in American English. The server wrote `9:05` in every 24-hour locale while Firefox wrote `09:05`, so a server-rendered chart did not match there.
