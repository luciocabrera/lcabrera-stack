---
'@lcabrera/ui': minor
---

`HelpGuide` takes two more renderers and four more style slots.

- `renderers.media` gets `{ topic }` and draws its output between the topic's title and its intro, with no wrapper, so `null` or `undefined` leaves the topic unchanged.
- `renderers.indexItem` gets `{ topic, href }` and fills each index entry in place of the default link. `href` is the anchor that link points at, `#` followed by the topic id, and the entry must contain its own link to it.
- `stepsStylex` and `notesStylex` reach each topic's `<ol>` of steps and `<ul>` of notes after their default styles, so a step renderer that draws its own number can remove the list's with `listStyle: 'none'`. `stepStylex` and `noteStylex` reach each step's and each note's `<li>`.

`HelpGuideRenderIndexItemArgs` and `HelpGuideRenderMediaArgs` are exported. A guide that sets none of the new props renders the same markup as before.
