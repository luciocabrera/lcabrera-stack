---
'@lcabrera/ui': minor
---

`TableRouteView` takes `cellRenderers` and `cellPalette` and passes both to `TableLayout` unchanged, so a table rendered from `createTableRouteLoader` data can draw its columns' `cell` calls with renderers registered on the client. A renderer is a function and cannot travel in loader data, so this prop is the only way to give a route table one without composing `useTableRoutePage` and `TableLayout` by hand. When the loader also sends a `cellPalette` in `columnsState`, the two are merged tone by tone and the prop wins: a tone both name takes the prop's colours, and a tone only the loader names keeps the loader's. Without either prop, the table renders as before.
