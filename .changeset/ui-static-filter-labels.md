---
'@lcabrera/ui': minor
---

A static filter's options can have display labels. `createStaticFilterOptions` takes each option as a plain value or as `{ label, value }`, and `StaticFilterOptionsDescriptor` gains the optional `labels` member, a plain object keyed by value. The select filter lists the labels, and its chips show the label of each chosen option in the column settings and in the table settings filters. A search in the list matches the labels. Filtering, the `filters` URL param and every saved entry still hold the value. A value with no label shows as itself, and a descriptor without `labels` renders as before. Each label must be unique, because the list identifies an option by its label.
