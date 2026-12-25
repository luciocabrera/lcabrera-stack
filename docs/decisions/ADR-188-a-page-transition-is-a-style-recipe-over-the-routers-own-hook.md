---
governs:
  - ui
---

# ADR-188 — A page transition is a style recipe over the router's own hook

**Status:** Accepted

**Date:** 2026-12-25

**Issue:** [#2077](https://github.com/luciocabrera/lcabrera-stack/issues/2077)

**Relates to:** [ADR-173](ADR-173-a-sticky-header-for-a-document-scrolled-page-is-a-style-recipe.md)

## Context

A list that opens into a detail page can grow the clicked picture into the
picture on that page with the browser's view transitions. The router starts the
transition when a link takes `viewTransition`. What is left for an application
is to name the two elements, style the `::view-transition-*` pseudo-elements,
and turn the animation off under reduced motion.

The issue asked for a hook that names the element being opened, and expected the
pseudo-element rules to need a plain CSS file. Neither turned out to be
necessary:

- `stylex.viewTransitionClass` compiles rules for those pseudo-elements, matched
  through `view-transition-class`.
- React Router's `useViewTransitionState(to)` is already true for exactly the
  item being opened or returned to, and false for a click that opens a new tab.

Two behaviours shape the recipe. StyleX drops a condition written inside
`viewTransitionClass`, with no error, so a media query there never reaches the
page. And the browser cross-fades the document by default, under reduced motion
as well, so leaving a page unstyled does not leave it still.

## Options considered

1. **A component that wraps the link and the picture.** It would own markup that
   differs in every application. Rejected.
2. **A CSS file beside `reset.css`.** An application would have to import it, and
   it could not read StyleX variables, so a theme could not change it. Rejected.
3. **Our own hook for the opening item.** It would repeat the router's, and would
   have to track the return journey and modified clicks itself. Rejected.
4. **A style recipe, as the sticky header is.** Chosen.

## Decision

`@lcabrera/ui/design-system/tokens/pageTransition.stylex` exports
`pageTransitionStyles` and `pageTransitionVars`.

- `root` is for `<html>`, `shared(name)` for the element both pages have, and
  `still(name)` for a header that must not fade. All three come from one style
  that sets a name and a transition class. `<html>` takes the name `root`, which
  is the name the browser already gives it.
- The application chooses names and decides which item has one, with the router's
  hook. The package exports no hook and no name helper.
- Each duration is `calc(<duration> * motion)`. `motion` is a variable that is 0,
  and 1 only under `prefers-reduced-motion: no-preference`. A theme that sets a
  duration therefore keeps the reduced-motion behaviour without restating it.
- The recipe uses the browser's own cross-fade and movement, and adds no
  keyframes.
- `AppDocument` does not change. An application opts in through its
  `customStylex`.

`@stylexjs/eslint-plugin`'s `valid-styles` rule reports `viewTransitionClass`,
because its list of properties lacks it. The false-positive
panel dismissed the finding as case
[FP-0010](../agents/adjudications/FP-0010.json), and the line carries the marker.
The one shared style keeps that to a single line.

## Consequences

- An application that puts `viewTransition` on a link and forgets `root` gets the
  browser's cross-fade under reduced motion. The README and the router skill say
  so; nothing enforces it.
- A theme for `pageTransitionVars` works only on `<html>`, because the
  pseudo-elements inherit from it.
- The hooks set their name and class as inline custom properties, so a content
  security policy has to allow inline style attributes, as this package's default
  one does.
- Two elements with one name make the browser skip the transition. An application
  that names every item, rather than the opening one, also makes each item move
  on its own.
