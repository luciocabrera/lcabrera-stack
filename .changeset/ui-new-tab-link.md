---
'@lcabrera/ui': minor
---

`NewTabLink` is a headless link that opens in a new tab, exported from the root barrel and from `@lcabrera/ui/components/NewTabLink`.

- It renders a plain `<a>` with `target="_blank"` and `rel="noopener noreferrer"`, plus any extra `rel` values, and needs no theme, provider or router.
- Its accessible name ends with a visually hidden hint: the `hint` prop, else the `navigation.opensInNewTab` translation, else the English default. With an `aria-label`, the hint is appended to it in parentheses.
- `renderHint` replaces the hidden hint, and `customStylex` styles the anchor.
- `NavLink`'s `opensInNewTab` now renders its hint and attributes through the same code, with the same output as before.
