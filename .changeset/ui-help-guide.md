---
'@lcabrera/ui': minor
---

`HelpGuide` draws a help page from topic data, and `HelpLink` links to one of its topics.

A `HelpTopic<TId>` has an `id`, which is its anchor, a `title`, and optionally an `intro`, ordered `steps`, `notes`, `questions` with their answers and a `link` to where the task is done. `TId` is the union of the topic ids, so a topic, a link or a check that names an id outside it is a type error.

`HelpGuide` renders an index of in-page links to every topic, then one `section` per topic: the title as a heading at `headingLevel` (default `2`), the steps as an ordered list, the notes under a heading one level down, each question as a heading one level down with its answer, the topic's link and a link back to the index. `hasIndex={false}` leaves out the index and the links back to it, `indexId` sets its anchor (default `help-index`), and `renderers` replaces the intro, the content of a step or a note, a question or the link. `labels` overrides the texts for one guide, `customStylex` styles the root, and the other `div` attributes pass through.

`HelpLink` is an inline `NavLink` to `${helpPath}#${topic}`. It opens in a new tab unless `opensInNewTab` is `false`, and its text is `children` or the `help.link` translation.

`assertHelpTopicsExist({ ids, topics })` throws an `Error` that names each id in `ids` that no topic has, so a test can check that every help link resolves. It imports no test runner.

The new texts are the `help` section of the translations, in English: `backToIndex`, `index`, `link` and `notes`.

`Title` takes `level` 4, 5 and 6, which render `h4`–`h6` and size the `plain` variant one step down each; `TitleLevel` widens to `1 | 2 | 3 | 4 | 5 | 6`.

Everything is exported from `@lcabrera/ui` and from `@lcabrera/ui/components/HelpGuide`.
