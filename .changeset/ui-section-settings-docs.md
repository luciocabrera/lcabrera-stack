---
'@lcabrera/ui': patch
---

The README says where to change a global setting or the language for a section since 0.34.0: in the root loader. The loader of a nested layout is not read for them when the root loader returns them, so an app that changed them in a layout has to move that code. In the root loader the change applies to the whole app, not to one section. It has an example with a default menu size.

The note on `showErrors()` of a form's `ref` says that a field that passes keeps an error the server gave it.
