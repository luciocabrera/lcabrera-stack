---
'@lcabrera/ui': patch
---

The `info` cell tone now pairs its fill with dark text. White text on that fill measured 2.7:1, below the WCAG AA 4.5:1 that body text needs. The `infoText` colour token changes in both themes, and `info` itself is unchanged. A column with `isHeaderHidden` now keeps its `label` as visually hidden text, so its `columnheader` has an accessible name and assistive technology can associate the cells beneath it. Before this change the header was empty, including the row-actions column's.
