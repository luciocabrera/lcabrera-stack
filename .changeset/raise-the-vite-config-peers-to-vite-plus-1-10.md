---
'@lcabrera/vite-config': minor
---

The `vite-plus` peer moves to `1.10.0`, the version this package is now exercised against. The other peers raise their floors to the versions it is tested with: `typescript-eslint` `^8.75.0`, `eslint-config-prettier` `^10.2.0` and `@react-router/dev` `^8.5.4`.

**This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.9.0 gets an unmet peer until it moves to 1.10.0.
