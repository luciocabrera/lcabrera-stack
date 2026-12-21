---
'@lcabrera/vite-config': minor
---

The shared ESLint rules now ask for `Number.NaN` and `Number.POSITIVE_INFINITY` instead of the global `NaN` and `Infinity`. `unicorn/prefer-global-number-constants` is off, and `unicorn/prefer-number-properties` checks `NaN` and `Infinity` too, so the ESLint pass agrees with Biome's `useNumberNamespace` and Sonar's S7773. A global `NaN` or `Infinity` now fails the ESLint pass, and `eslint --fix` rewrites it.
