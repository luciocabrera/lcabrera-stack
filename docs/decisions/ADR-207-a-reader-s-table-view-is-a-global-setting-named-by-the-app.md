---
governs:
  - ui
---

# ADR-207 — A reader's table view is a global setting, named by the app

**Status:** Accepted

**Date:** 2026-12-28

**Issue:** [#2296](https://github.com/luciocabrera/lcabrera-stack/issues/2296)

**Relates to:** [ADR-199](ADR-199-show-static-rows-as-cards-with-one-dom-and-a-container-query.md)

## Context

With `compactLayout='cards'` the width of a table decides between a table and cards.
Some readers want one of the two at every width, and want it to stay that way on the
next visit. A cell can hold a field, so a change of view must not lose what is typed.

## Options considered

1. **Render a table or cards from script.** The rows would mount again on a change
   and lose typed text, ticks and focus. Rejected.
2. **A second set of styles for "always".** Every narrow declaration would be written
   twice. Rejected.
3. **Change only the font size of the container.** Chosen. ADR-199 already reads the
   condition in `em` of the scroll box, so a very large size makes it true at every
   width and `0` makes it false.

For the saved choice:

1. **The table's own cookie state.** A static table with rows of its own has no
   persistence key and no loader that reads one. Rejected.
2. **`localStorage`.** The server cannot read it, so the first paint would show the
   wrong view. Rejected.
3. **The global settings.** Chosen. The root loader reads them before the first paint.

## Decision

**`viewMode` is the view the app chooses, and `viewSwitchKey` lets the reader change
it.** One prop turns the control on and names the choice, so there is no control that
cannot save and no name without a control.

**The app gives the name.** A title or an `aria-label` is translated and can repeat, so
the package does not fall back to one.

**Only a choice that differs from `viewMode` is stored.** The settings share one cookie,
which has a size limit. It also means a reader who went back to the app's view follows
it when the app changes it.

**A stored value the package does not know counts as no choice.** The cookie outlives a
release.

**The control is a native select.** Three named choices fit one, and it works on a
phone and with a keyboard without code of its own.
[ADR-212](ADR-212-a-table-s-choices-live-in-its-settings-with-a-menu-on-request.md) moved it into the
settings, and made `'table'` show cards under 30rem.

## Consequences

- Two tables with the same name share one choice.
- The control needs a router, because the settings are saved by posting to a route.
- A table outside `AppProviders` holds its own settings, which start from the defaults. It
  does not save a choice, because the cookie is written whole and the defaults would
  replace the reader's other settings.
- The virtual layout has neither prop, since it has no cards.
