---
'@lcabrera/ui': patch
---

`Agenda` writes a slot's time in the short form of its locale: `09:00` in Dutch, German or French, and still `9:00` in Spanish and `9:00 AM` in American English. It wrote `9:00` in every 24-hour locale on the server while Firefox wrote `09:00`, so a server-rendered agenda did not match there.
