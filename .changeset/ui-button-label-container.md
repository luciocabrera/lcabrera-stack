---
'@lcabrera/ui': patch
---

A `Button` or `NavLink` without an `icon` keeps its text at every width. The shared interactive label used to hide in any button 60px wide or narrower, and since the button was its own size container, a text-only button in a shrink-to-fit parent measured its padding alone, stayed under 60px and showed an empty box with no accessible name. The button is now a size container only when it has an icon, so a text-only one sizes to its label, and its label never collapses.

A button or link with an icon still collapses to the icon in 60px or less, but the label is now visually hidden rather than `display: none`, so the control keeps the label as its accessible name.

`FormPreview`'s page, language and screen options are each as wide as their label.
