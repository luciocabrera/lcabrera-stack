---
governs:
  - ui
---

# ADR-205 — A form asks before a navigation loses its changes

**Status:** Accepted

**Date:** 2026-12-28

**Issue:** [#2236](https://github.com/luciocabrera/lcabrera-stack/issues/2236)

## Context

`Form` asks "Discard changes?" when its own Cancel is pressed. A link, the back button, a
reload or a closed tab loses the same text without a question.

React Router lets a page block a navigation, with one limit: it asks one blocker at a time,
the last one registered.

## Options considered

1. **Every form asks.** A login, a search or a contact form would then ask "Discard
   changes?" when the reader follows a link. Rejected as a default.
2. **No form asks unless told to.** Every editor has to know about the prop to stop losing
   text. Rejected.
3. **A form with `cancelTo` asks, and `shouldAskBeforeLeaving` overrides it.** Such a form
   already promises that leaving it is a decision. Chosen.

## Decision

**A form registers its blocker only while it has unsaved changes.** A blocker registered for
the whole life of the form would silence one the application registered earlier, also on a
form nobody touched.

**The question lives above the tab panels** ([#2286](https://github.com/luciocabrera/lcabrera-stack/issues/2286)).
`Tabs` hides a closed panel with React's `Activity`, which removes the panel's effects and
the blocker with them. The outermost `Tabs` therefore asks for every form inside it. That
also gives two edited forms one question, where the router would have asked only the last
blocker registered. Keeping the effects of closed panels alive instead would keep every
subscription and timer in them running.

**Only another pathname counts as leaving.** Search params hold tabs and filters on the same
page.

**The form's own submit and a confirmed Cancel pass without a question.** Each allows one
navigation, because the router does not tell a blocker what started it. A redirect after a
submit never reaches a blocker. A redirect to another site unloads the page, so the form
does not stop an unload while it is being sent.

**`Modal` stays open until `isOpen` changes.** The browser closed the dialog on Escape before
the application heard about it. The question of a form inside it then opened in a closed
dialog, where nobody could see it. `Modal` takes the Escape key itself, because Chromium
closes a dialog without a cancelable event on a second Escape with no click or key in
between.

## Consequences

- A page that keeps its own `useBlocker` around a form with `cancelTo` has two blockers while
  the form has changes. It sets `shouldAskBeforeLeaving={false}` or drops its own.
- A form that saves and stays on the page still differs from what it started with. The
  application calls `reset(values)` after the save.
- A `Modal` whose `onClose` does nothing no longer closes on Escape.
- A form inside an application's own hidden `Activity` does not ask, because no host of the
  package is above it.
- A submit gives permission for its own form only: sending one form to another page still
  asks about another edited form in the same tabs.
- A confirmed Cancel gives permission for every form of the host. Its question reads the same
  as the one for a link, so a second one looks like a repeat and not like a question about
  another form ([#2300](https://github.com/luciocabrera/lcabrera-stack/issues/2300)).
- A form sent to its own page whose action then redirects leaves without that question,
  because a redirect never reaches a blocker.
