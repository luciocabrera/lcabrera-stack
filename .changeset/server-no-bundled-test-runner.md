---
'@lcabrera/server': patch
---

The tarball no longer carries `dist/testing/`, or the copies of vitest, chai, expect-type, tinybench and magic-string under `dist/node_modules/` that came with it. No `exports` entry reached any of them. The package's own test support is now left out of the build, as it already was out of the shipped source.
