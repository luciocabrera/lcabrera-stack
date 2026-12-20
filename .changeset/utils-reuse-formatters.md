---
'@lcabrera/utils': minor
---

New helpers `getNumberFormatter`, `getDateTimeFormatter` and `getCollator` give an `Intl` object for a locale and its options, and reuse it on the next call. `isSupportedLocale` tells whether a tag is well formed and has locale data, and `resolveLocale` answers a supported tag or the fallback.

`formatNumber`, `formatCurrency` and `formatDate` use them, so formatting many values no longer builds an `Intl` object for each one. A malformed or unsupported locale now gives `en-US` output. Before, a malformed one gave the bare value, and an unsupported one took the locale of the machine.

`formatCurrency` no longer adds a second space, or one after a minus sign, in a locale that already separates the symbol, such as `nl`, `es-MX` and `sv`. Output in `en-US` is the same as before.
