---
'@lcabrera/ui': minor
---

A dialog `SidePanel` can close on a press outside it. Set `isLightDismiss` and the panel renders `closedby="any"`. In a browser without `closedby`, such as Safari, it closes when a press and its release both land outside the panel. Either way it closes through `onClose`, the callback Escape calls, and a drag that starts inside the panel and ends outside it leaves it open. `isLightDismiss` wins over a `closedby` passed through the dialog props. It is off by default, so a panel that does not set it still closes only on Escape and its close button. A pinned panel ignores it.
