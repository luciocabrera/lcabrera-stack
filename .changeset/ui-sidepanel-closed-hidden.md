---
'@lcabrera/ui': patch
---

A closed dialog `SidePanel` is now `display: none`, so none of its controls can take focus by Tab and it is no longer in the accessibility tree. Before, a closed panel was only moved off screen, so Tab could still reach its buttons and links after it closed.

The panel still slides out when it closes, and it now also slides in when it is mounted with `isOpen` already true. Under `prefers-reduced-motion: reduce` it opens and closes without the slide. A pinned `SidePanel` is unchanged.
