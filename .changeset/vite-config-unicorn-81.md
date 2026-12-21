---
'@lcabrera/vite-config': minor
---

The `eslint-plugin-unicorn` peer moves to `^81.0.2`. In 81, `unicorn/no-magic-escape-sequences` and `unicorn/prefer-string-coercion` join the recommended set the shared ESLint config enables, and so do `unicorn/prefer-map-get`, `unicorn/no-adjacent-block-comments` and `unicorn/prefer-named-character-references`. `unicorn/prefer-default-parameters` reports more fallbacks than it did in 80. A project's ESLint pass can report new findings after the upgrade. Its suggestion is not safe everywhere: a default parameter replaces `undefined` only, so a fallback written with `??` that also receives `null` changes behaviour if it is rewritten.

`unicorn/no-null` moves from the ESLint factories to `./lint`. From 81 the ESLint rule also reports `null` in a type, which a ref, a DOM value or a Web API result forces, and it has no option to skip types, so the ESLint factories now turn it off. `createLintConfig` turns Oxlint's `unicorn/no-null` on instead, which reports `null` values only. Files matching `**/scripts/**/*.{js,mjs,cjs}`, `**/*.config.{js,mjs,cjs}` or `**/*.stylex.ts` stay exempt, as in the ESLint factories; a `.ts` script or a `vite.config.ts` is not. `createLintConfig` also takes a `toolingScriptPatterns` option, like the ESLint factories, for scripts kept elsewhere.

**This is the breaking part:** a consumer on 80 gets an unmet peer until it moves to 81. A project that uses the ESLint factories without `./lint` no longer gets a `null` check from this package. A project that uses `./lint` without the ESLint factories gets one for the first time: its `null` values start failing `vp lint`.
