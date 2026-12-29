---
governs:
  - ui
---

# ADR-212 — A table's settings button opens a small menu

**Status:** Accepted

**Date:** 2026-12-29

**Issue:** [#2360](https://github.com/luciocabrera/lcabrera-stack/issues/2360)

**Relates to:** [ADR-207](ADR-207-a-reader-s-table-view-is-a-global-setting-named-by-the-app.md),
[ADR-210](ADR-210-the-sort-sign-adds-its-width-to-a-column-s-minimum.md)

## Context

The list to pick a view stood beside the title at all times, or in a row of its own. It
took room on every page for something a reader sets once. On a phone it did not fit,
and "Table" there gave rows that had to be moved sideways. Readers also wanted to turn
the sort signs off, which had no place yet.

## Options considered

1. **A tab in the full settings.** A static table often has no full settings, and
   they keep a draft until Accept, while a view is best judged at once. Rejected.
2. **A second button beside the settings button.** Two buttons for settings. Rejected.
3. **A small menu behind the settings button.** Chosen.

## Decision

**The settings button opens a menu** with the views, the switch for the sort signs and
"All settings". Each part shows only where the table has it. With nothing to pick the
button opens the full settings, as before.

**Under 30rem of its own width a table always shows cards**, whatever is saved. The menu
has nothing to offer there, so the button goes to the full settings, or is hidden.

**The sort signs are the reader's choice only where the app shows them.** The choice is
saved like the view, under `viewSwitchKey` or else `persistenceKey`. Only "hidden" is
stored.

**One button in the DOM.** Without a title bar it stands over the corner of the header
row, and in a row with the sort list while cards show. A change of view then keeps the
menu open.

**The "Details" tab of the full settings is off** unless the app asks for it with
`features.details`. It shows technical facts, and most readers have no use for them.

## Consequences

- The full settings are one press further away in a table that has something to pick.
- `viewMode='table'` no longer means a table at every width.
- An app that relied on the "Details" tab has to turn it on.
