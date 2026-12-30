---
governs:
  - ui
---

# ADR-212 — A table's choices live in its settings, with a menu on request

**Status:** Accepted

**Date:** 2026-12-30

**Issue:** [#2360](https://github.com/luciocabrera/lcabrera-stack/issues/2360)

**Relates to:** [ADR-148](ADR-148-table-density-falls-back-from-the-table-to-its-prop-to-the-global-default.md),
[ADR-207](ADR-207-a-reader-s-table-view-is-a-global-setting-named-by-the-app.md),
[ADR-210](ADR-210-the-sort-sign-adds-its-width-to-a-column-s-minimum.md)

## Context

The list to pick a view stood beside the title at all times, or in a row of its own. It
took room on every page for something a reader sets once. Readers also wanted to turn
the sort signs off, which had no place yet. More choices like these will follow.

## Options considered

1. **A second button beside the settings button.** Two buttons for settings. Rejected.
2. **A small menu behind the settings button, in every table.** It puts the full settings
   one press further away, also in a table whose menu would hold only one choice. Rejected
   as the default.
3. **The "Display" tab of the settings, and the small menu only where someone asks for
   it.** Chosen.

## Decision

**The settings button opens the settings at once**, in every table. The "Display" tab holds
the view, the switch for the sort signs and the quick actions, each only where the table
has it. They are a draft until Accept, like everything else there.

**Quick actions put choices in a small menu.** With one or more turned on, the button opens
a menu with those and "All settings" at the bottom. A choice there works at once. An empty
list means off, so there is no second switch to keep in step.

**The nearest one decides:** what the reader picked for the table, then the table's
`quickActions`, then the app's `tableDefaults`, then none. The app's defaults are a prop and
not part of the global settings. The settings cookie of a reader would otherwise keep an
old default for good.

**A static table without `features.settings` gets a "Display" tab alone** when it has a
view to pick. The button then has something to open, and the app keeps its say over
filters, columns and widths.

**Under 30rem of its own width a table always shows cards**, whatever is saved. There is no
view to pick there. The button goes to the settings, or is hidden in a table that has only
the view.

**The sort signs are the reader's choice only where the app shows them.** That choice and
the quick actions are saved under `viewSwitchKey` or else `persistenceKey`. Only what
differs from the default is stored.

**The "Details" tab of the settings is off** unless the app asks for it with
`features.details`. It shows technical facts, and most readers have no use for them.

## Consequences

- A change of view takes four presses in a table without quick actions, and two with them.
- `viewMode='table'` no longer means a table at every width.
- An app that relied on the "Details" tab has to turn it on.
