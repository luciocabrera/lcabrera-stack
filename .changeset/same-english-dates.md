---
'@lcabrera/ui': minor
'@lcabrera/utils': minor
---

An English date that starts with a weekday is now written the same way on the server and in every browser. Safari's engine places the comma after the weekday differently from Node, so an `Agenda` in `en-GB` did not hydrate there and was drawn again on every load. Such dates now have no comma after the weekday when the day comes first: `Monday 28 December 2026`, `Mon 28 Dec`. `en-US` and other languages keep their text. `formatDate` with the `full` preset and the label of a `Table` group by day follow the same rule, and the new `toSameDateText` in `@lcabrera/utils` applies it to the parts of a date you format yourself (`formatToParts` or `formatRangeToParts`).
