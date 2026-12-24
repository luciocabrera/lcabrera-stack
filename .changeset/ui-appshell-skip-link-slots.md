---
'@lcabrera/ui': minor
---

`AppShell` now starts with a skip link, the first tab stop on every page and hidden until it has focus. Activating it moves focus to `<main>`, which gets a `useId()` id and `tabIndex={-1}`. Its text is the new `navigation.skipToContent` translation, `Skip to main content` in English.

`RootComponent` takes three optional `ReactNode` slots: `beforeContent` and `afterContent` render on either side of `<main>`, outside it, and `navigationFooter` renders at the end of the navigation footer, after the theme and session controls. A slot left out renders nothing, and a navigation with no controls and no `navigationFooter` still renders no footer.

`accessibility` in `design-system/tokens/commons.stylex` adds `visuallyHiddenUntilFocused`: the `visuallyHidden` box, revealed at its natural size while the element has focus. The skip link composes it.
