---
'@lcabrera/utils': minor
'@lcabrera/ui': minor
---

`NumberFormatOptions` takes `useGrouping`, and `formatNumber` passes it on to `Intl.NumberFormat`: `useGrouping: false` writes `1179` where the locale would write `1,179`. A table `number` column forwards it from `format.number`, in its cells and in its group-row aggregates. Leaving it out writes what it always did.
