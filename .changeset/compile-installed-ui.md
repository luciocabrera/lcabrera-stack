---
'@lcabrera/vite-config': minor
---

`createReactRouterPluginsConfig` compiles an installed `@lcabrera/ui` with the
React Compiler. The compiler skips `node_modules` by default, so the package's
components rendered without the memoization they rely on. No other package in
`node_modules` is compiled, and your own files are, as before.

No change to your config is needed, unless you set
`babelConfigOverrides.plugins`. That list still replaces the default one, so
pass the new `isReactCompilerSource` to the compiler in it:
`['babel-plugin-react-compiler', { sources: isReactCompilerSource }]`.

Expect a slower build, a slower first load of the development server and a
larger client bundle, because the compiler now runs on the whole package.
