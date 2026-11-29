---
'@lcabrera/ui': patch
---

Two Table helpers are rewritten to satisfy `eslint-plugin-unicorn` 80. The actions popover's open-above check loses a clause that could never decide the result: it now opens above when the space below is short and there is more space above than below, which is what it did before. The empty-state notice builds its title with one conditional instead of two return objects. Neither changes behaviour.
