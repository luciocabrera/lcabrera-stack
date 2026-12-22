---
'@lcabrera/ui': minor
---

`HelpGuide` takes a StyleX style for each of its parts and lets you choose when the notes heading shows.

- `indexStylex`, `indexListStylex`, `sectionStylex` and `titleStylex` style the box that holds the index, the index's list of links, each topic's section and each topic title's container. Each one applies after the defaults, and leaving one out changes nothing.
- `notesHeading` takes `'always'` (the default, the same output as before), `'never'`, or `'withSteps'`, which heads a topic's notes only when the topic also has steps. The notes list renders in every case.
- `HelpGuideNotesHeading` is exported from the root barrel.
