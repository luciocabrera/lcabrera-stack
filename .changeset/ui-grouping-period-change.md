---
'@lcabrera/ui': patch
---

A grouping change that moves only a group key's period now applies. Picking another period for a key already in the table settings drawer, or a period for a key that had none, and accepting regroups the table and writes the new period into the `grouping` search param. Before, the drawer's period select snapped back and Accept kept the old grouping, so the only way to move a key to another period was to remove it and add it again. A grouping update that changes only `totalsPlacement` also counts as a change now. Accept still takes the totals position from the drawer's own totals control, so a drawer left open after an earlier Accept does not write the `grouping` param again when nothing in it changed.
