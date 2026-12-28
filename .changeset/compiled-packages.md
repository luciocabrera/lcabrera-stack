---
'@lcabrera/vite-config': minor
---

`createReactRouterPluginsConfig` takes `compiledPackages`, a list of installed
packages the React Compiler compiles besides your own files, such as
`['@lcabrera/ui']`. The compiler skips `node_modules` otherwise. The list is
empty by default, so nothing changes until you set it.

A compiled package makes the client bundle larger and the build longer, so
measure before you add one. The option has no effect beside a
`babelConfigOverrides.plugins` list, which replaces the compiler's entry, and the
types refuse the two together.
