---
'@lcabrera/ui': minor
---

`BackToTopButton` is a round button fixed to the bottom inline-end corner of a page whose document scrolls. It takes a required `label`, its accessible name, an optional `focusTargetId`, and a `customStylex` applied last. It shows once the page is scrolled past its first viewport and its end is less than one viewport below the viewport, so it never shows within the first viewport and does not flicker when the document's height changes during a scroll. The server renders it hidden. A focused button stays shown, so focus never drops to the page body. A click scrolls the document to the top, smoothly or instantly when the reader asks for reduced motion, and then focuses `focusTargetId` without a second scroll. Import it from `@lcabrera/ui` or `@lcabrera/ui/components/BackToTopButton`.
