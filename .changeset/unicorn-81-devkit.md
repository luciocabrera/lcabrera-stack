---
'@lcabrera/devkit': patch
---

Rewrites two fallbacks for an absent `scripts`, `files` or `tasks` entry so they read the entry where it is used. `create` and `serialiseManifest` still treat a missing or `null` entry as empty, so nothing changes at runtime.
