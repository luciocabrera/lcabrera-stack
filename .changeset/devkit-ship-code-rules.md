---
'@lcabrera/devkit': minor
---

`devkit sync` places three more path rules in `.claude/rules/`: `typescript.md`, `react-components.md` and `testing.md`, at every profile. Until now `routes-data.md` was the only one, so an agent in a consumer repository had no written TypeScript or component standard to follow. A repository that already has a file at one of those paths keeps it: `sync` reports it as a conflict and `devkit doctor --check` fails until you either delete your file and sync again, or keep it with `devkit doctor --accept <path> --reason "<why>"`.
