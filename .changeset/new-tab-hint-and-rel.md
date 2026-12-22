---
'@lcabrera/ui': minor
---

Every new-tab link now separates its hint the same way and renders one `rel`.

- The visually hidden hint after the link text now starts with a space and sits in parentheses, as the hint after an `aria-label` already did. `Book now` with the hint `opens in a new tab` reads `Book now (opens in a new tab)` in both. A hint that already starts with a space or carries its own parentheses gets them once.
- `NavLink opensInNewTab`, and so `HelpLink` and the `SavedNotice` link, now render `rel="noopener noreferrer"` like `NewTabLink`, and a `rel` you pass is added after those two instead of replacing them. A link that must send the referrer sets `target` and `rel` on a `NavLink` without `opensInNewTab`.
