---
'@lcabrera/ui': minor
---

`ScrollProgress` is a decorative line fixed to the top of the viewport that fills as the reader scrolls, with CSS scroll-driven animation and no script. It follows the document's scroll by default. With `follows='element'` it follows the element carrying `scrollProgressStyles.followed`: empty until that element's start reaches the top of the window, and full once its end reaches the bottom. `scrollProgressStyles.scope` lets the line and the element sit in different components. The line is `aria-hidden`, takes no pointer events, sits one above `zIndex.sticky`, stays empty on a page that cannot scroll, and renders only where scroll-driven animations are supported and motion is allowed. `scrollProgressVars`, exported from `@lcabrera/ui/design-system/tokens/scrollProgress.stylex`, sets its colour and thickness, and `customStylex` is applied last.
