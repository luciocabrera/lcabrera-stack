---
'@lcabrera/ui': minor
---

After a save that redirects back to the same page, a `Form` in `edit` mode shows the `initialValues` the loader then gives, and starts from them. Before, it kept the sent text until the app called `reset` or gave it another `key`, so a value the server changed on the way in did not show, and the form still counted as unsaved. A field edited while the save was on its way keeps its text. A form whose action returns a result keeps the typed text as before: call `reset(values)` when that save worked.
