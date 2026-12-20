---
'@lcabrera/devkit': patch
---

`devkit closure` no longer reports a skill's mention of a file its framework places in the application. A skill lists those files under `app-files:` in its `SKILL.md` frontmatter, and closure skips a backticked path in that skill's markdown only when it equals an entry exactly, so a misspelt path is still reported. The shipped `react-router-framework-mode` skill declares `app/root.tsx`, `app/routes.ts`, `app/entry.client.tsx` and `app/entry.server.tsx`, which an application on the agent profile saw as seven escapes.
