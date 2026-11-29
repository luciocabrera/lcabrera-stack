---
'@lcabrera/vite-config': minor
---

The `eslint-plugin-unicorn` peer moves to `^80.0.0`. In 80, `unicorn/prefer-minimal-ternary` and `unicorn/prefer-simplified-conditions` flag more patterns than they did in 79. Both are in the recommended set that the shared ESLint config enables, so a project's ESLint pass can report new findings after the upgrade.

**This is the breaking part:** a consumer on 79 gets an unmet peer until it moves to 80.

The README now says that a `build`, `start`, `test` or `test:coverage` script in `package.json` stops `vp run` from loading the tasks `./run` defines.
