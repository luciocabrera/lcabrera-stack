---
'@lcabrera/devkit': minor
---

`devkit sync` places an `AGENTS.md` at the repository root, at every profile, and a `CLAUDE.md` that imports it. It says which path rule covers which file and when to open which skill, so an agent that does not load `.claude/rules/` by itself is told to read them. Write your project's own instructions in `PROJECT.md`: the placed file sends every agent there, says it wins, and `sync` never writes it. A file of yours that is already at either path stays as it is, and the other one is still placed. `sync` and `doctor` print yours as `owned`, and `doctor --check` does not count it as drift. If you keep your own `CLAUDE.md`, add the line `@AGENTS.md` to it; if you keep your own `AGENTS.md`, add a line that points at `.claude/rules/`. `paths.instructions` moves both files.
