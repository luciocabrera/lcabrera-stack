---
'@lcabrera/server': patch
---

The tarball no longer carries `dist/testing/`, or the copy of vitest and the packages it pulls in under `dist/node_modules/` that came with it. No `exports` entry reached any of it. The package's own test support is now left out of the build, as it already was out of the shipped source.
