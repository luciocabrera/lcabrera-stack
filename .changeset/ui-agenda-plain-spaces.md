---
'@lcabrera/ui': patch
---

`Agenda` prints the same date and time ranges on the server and in the browser. Node writes thin spaces around the dash of a range and Chromium writes plain ones, so a server-rendered week with `getDateHref`, or an agenda with events, failed to hydrate.
