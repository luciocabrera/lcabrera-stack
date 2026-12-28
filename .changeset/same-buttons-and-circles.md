---
'@lcabrera/ui': minor
---

- The footer of `FormPreview` puts its primary button first, then the other save choices, and keep editing last. A `Form`'s footer starts with its primary button too. A test that finds these buttons by position has to follow the new order. The last entry of `saveChoices` is still the primary one.
- A `NavLink` in a button variant centres its text, as a `Button` does. A list of such links that should start at the edge, outside `Navbar`, needs `textAlign: 'start'` in `customStylex`.
- The circle of a radio option is level with the first line of its label, whatever line height the page has.
