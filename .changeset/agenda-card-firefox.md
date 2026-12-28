---
'@lcabrera/ui': patch
---

In Firefox, the details of an `Agenda` event open beside its block when the block was scrolled into view. Before, they opened away from it, by the distance the grid was scrolled. A popover whose block scrolls out of view leaves the viewport with it in Firefox; other browsers keep it at the edge.
