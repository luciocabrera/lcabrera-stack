---
'@lcabrera/devkit': patch
---

The `workspace` blueprint no longer writes the `minimatch@10` override. ESLint, typescript-eslint and ts-morph now ask for the patched major themselves, so a new repository gets it without the override.
