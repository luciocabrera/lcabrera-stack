---
'@lcabrera/devkit': patch
---

`devkit create` now amends its initial commit after a successful install, so the lockfile and the files the `prepare` task generates are tracked and `git status` is clean straight after the run. Ignored files, including the copied environment file, stay out of the commit, and so does `node_modules`. A failed install or a failed amend leaves the initial commit as it was, and the summary says that what the install wrote is uncommitted.
