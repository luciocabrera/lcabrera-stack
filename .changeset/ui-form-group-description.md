---
'@lcabrera/ui': minor
---

A Form `group` node takes a `description` of any content, a sentence or a figure, and so does the `fieldGroup` builder. It renders under the group's heading and before its first field. A group with a description becomes a `role="group"`, named by its label, whose `aria-describedby` points at the description, and a collapsed group hides the description from view with its fields, while a screen reader still announces it on the group. A group without one renders as before.
