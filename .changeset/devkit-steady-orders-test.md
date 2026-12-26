---
'@lcabrera/devkit': patch
---

The orders route test placed at the `monorepo` and `full` profiles no longer fails on a busy machine. It gave the first render one second to finish, which a loaded runner can exceed. It now waits for the render itself, and only a render that hangs for 30 seconds times out. A new `monorepo` tree also passes its own `vp check` again: a test there declared a default its type rules out.
