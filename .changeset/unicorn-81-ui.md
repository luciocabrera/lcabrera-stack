---
'@lcabrera/ui': patch
---

Moves the fallbacks for optional inputs in the Form's initial state, `GlobalSettingsProvider`, the table pinning, sizing, fold and details helpers and `createTableRouteLoader` into default parameters, and names the minus sign that number parsing accepts as a constant. Each of those inputs is typed without `null`, so nothing changes at runtime.
