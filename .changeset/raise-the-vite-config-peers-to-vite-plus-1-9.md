---
'@lcabrera/vite-config': minor
---

The `vite-plus` peer moves to `1.9.0`, the version this package is now exercised against. The lint peers raise their floors to the versions it is tested with: `eslint-plugin-react-dom` and `eslint-plugin-react-x` `^5.30.8`, and `globals` `^17.15.0`.

**This is the breaking part:** `vite-plus` is pinned exactly, so a consumer on 1.8.0 gets an unmet peer until it moves to 1.9.0.
