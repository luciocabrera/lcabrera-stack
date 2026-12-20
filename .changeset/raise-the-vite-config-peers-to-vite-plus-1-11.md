---
'@lcabrera/vite-config': minor
---

The `vite-plus` peer moves to `1.11.1`, the version this package is now exercised against. The other peers raise their floors to the versions it is tested with: `eslint` `^10.17.0`, `typescript-eslint` `^8.76.0`, `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.30.9`, and `@react-router/dev` `^8.5.5`.

**This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.10.0 gets an unmet peer until it moves to 1.11.1.
