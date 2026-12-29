---
'@lcabrera/ui': minor
---

An app can declare what can be done with a row of a `Table`: `rowActions` on the `actions` column answers a list of actions, each with a label and a handler or an address, and optionally an icon, a reason why it is unavailable, `isDanger` and `isHidden`. One visible action shows as a button, two or more in the ⋮ menu, together with the items of `crud`. On a card, the menu is in the title row and a single button is under the fields. In the static layout the column grows to fit the button; in the virtual layout, give it a `width`.

The ⋮ button of each row is now named after its row, as `Row actions: <row>`, from the column that heads the card or from `rowLabel`. A test that looks for the exact name `Row actions` needs the new name. The translations have a new key, `table.rowActionsFor`.

Opening a row menu moves the focus to its first item, the arrow keys move between the items, and closing it gives the focus back to its button.

A table menu, of a column or of a row, now opens upwards when the window has no room below it, and a short table no longer pushes it over its own button.

`Tooltip` takes `customStylex` for its box, and on a touch screen the items of a column menu are 44px high.
