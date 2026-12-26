---
'@lcabrera/devkit': minor
---

`devkit sync` places an `AGENTS.md` at the repository root, at every profile, and a `CLAUDE.md` that imports it. It says which path rule covers which file and when to open which skill, so an agent that does not load `.claude/rules/` by itself is told to read them. Write your project's own instructions in `PROJECT.md`: the placed file sends every agent there, says it wins, and `sync` never writes it. A repository that already has an `AGENTS.md` or a `CLAUDE.md` keeps it. `sync` and `doctor` print it as `owned`, and `doctor --check` does not count it as drift; add a line to it that points at `.claude/rules/`. `paths.instructions` moves both files.
