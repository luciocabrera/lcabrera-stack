---
'@lcabrera/ui': minor
---

`BackToTopButton` is a round button fixed to the bottom inline-end corner of a page whose document scrolls. It takes a required `label`, its accessible name, and an optional `focusTargetId`. It shows in the last viewport of a page more than two viewports long, and the server renders it hidden. A focused button stays shown, so focus never drops to the page body. A click scrolls the document to the top, smoothly or instantly when the reader asks for reduced motion, and then focuses `focusTargetId` without a second scroll. Import it from `@lcabrera/ui` or `@lcabrera/ui/components/BackToTopButton`.
