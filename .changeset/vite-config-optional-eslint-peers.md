---
'@lcabrera/vite-config': minor
---

Every ESLint package is now an optional peer, so a project that uses no ESLint subpath installs none of them.

`@lcabrera/eslint-plugin` moved from `dependencies` to an optional peer (`>=0.4.4 <1.0.0`), and `@eslint/js`, `eslint`, `typescript-eslint`, `eslint-config-prettier`, `globals`, `@stylexjs/eslint-plugin` and the `eslint-plugin-*` set are now optional peers too. `vite-plus` is the only required peer. A project that lints with `./lint` alone no longer gets typescript-eslint installed, so a `typescript` 7 install no longer reports an unmet peer.

**Action needed if you use `./eslint-base-custom-rules` or `./eslint-custom-rules`:** your package manager no longer installs their packages for you. Add them to your own `devDependencies`:

- `./eslint-base-custom-rules`: `eslint`, `@lcabrera/eslint-plugin`, `@eslint/js`, `typescript-eslint`, `eslint-config-prettier`, `eslint-plugin-perfectionist`, `eslint-plugin-security`, `eslint-plugin-unicorn`, `globals`.
- `./eslint-custom-rules`: the same set, plus `eslint-plugin-react-x`, `eslint-plugin-react-dom`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` and `@stylexjs/eslint-plugin`.

Without them, the two subpaths fail at different moments. `./eslint-base-custom-rules` imports its set statically, so the `import` fails with `ERR_MODULE_NOT_FOUND` ("Cannot find package '@eslint/js' imported from …"). `./eslint-custom-rules` imports only `@lcabrera/eslint-plugin` statically; without it the `import` fails the same way. It resolves the rest from your `tsconfigRootDir` when `createCustomRulesLintConfig()` runs, so with only `@lcabrera/eslint-plugin` installed the `import` succeeds and the awaited call rejects with `MODULE_NOT_FOUND` ("Cannot find module 'typescript-eslint'", with a require stack naming your `package.json`).

`./fmt`, `./lint`, `./pack`, `./run`, `./eslint-restrictions` and `./fixReactRouterAssets` need only `vite-plus`.
