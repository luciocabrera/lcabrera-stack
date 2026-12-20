---
'@lcabrera/ui': minor
---

`Tabs` takes `shouldFillHeight`, which is on by default. With `shouldFillHeight={false}` the tabs are as tall as the open panel and have no scroll area, so the page scrolls and no space is kept free for a scrollbar. Add `hasPadding: false` to a tab and its content lines up with the tab strip. Tabs without the new prop look the same as before.
