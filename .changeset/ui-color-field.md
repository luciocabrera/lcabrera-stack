---
'@lcabrera/ui': minor
---

`Form` has a new field type, `color`: a palette you pass in as named choices with a swatch, posted as `#rrggbb`. It offers no colour unless the field is required, keeps a saved value that is not in the palette, and previews text on the chosen colour. `hasCustomColor` adds the browser's own colour chooser. The options of a `radio` field take a `description` too, and `createFieldBuilders` gives a `colorField`. An application with its own translations can add `anotherColor`, `noColor` and `ownColor` to its `form` section; without them the English texts are used.
