---
'@lcabrera/ui': patch
---

`ScrollProgress`'s `customStylex` takes a `stylex.createTheme` result, alone or in a list with styles, so a `scrollProgressVars` theme typechecks on the line itself. Only the type refused it before.
