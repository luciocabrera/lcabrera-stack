---
'@lcabrera/utils': minor
---

`toCsv` (`@lcabrera/utils/csv/to-csv.util`) turns columns and rows into CSV text a spreadsheet opens correctly. It quotes the fields that need it, and the separator, the line end and the number format are options, so a file for a locale with a decimal comma can use `;` and `1234,50`. `shouldEscapeFormulas` stops a spreadsheet from running typed text as a formula.
