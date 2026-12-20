---
'@lcabrera/devkit': patch
---

`init` reads the tasks a Vite+ repository defines in `vite.config` under `run.tasks`, by asking the installed Vite+ for its task graph (`vp run --json`). A `test` task defined there, with no `test` script in `package.json`, now makes `commands.test` `vp run test` instead of `vp test run`. A repository that does not declare Vite+, has not installed it, or whose config does not load is inferred as before.
