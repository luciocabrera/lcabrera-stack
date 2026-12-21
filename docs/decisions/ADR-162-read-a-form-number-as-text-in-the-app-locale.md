---
governs:
  - ui
---

# ADR-162 — Read a Form number as text in the app locale

**Status:** Accepted

**Date:** 2026-12-20

**Issue:** [#1772](https://github.com/luciocabrera/lcabrera-stack/issues/1772)

**Relates to:** [ADR-156](ADR-156-one-locale-for-the-app-taken-from-its-language.md)

## Context

A Form `number` or `currency` field rendered `<input type="number">`. Chromium's
number input drops a comma it does not read, so 45,5 typed in a comma locale
became 455, and `badInput` stayed false. Nothing told the reader. A phone keypad
opened by `inputMode="decimal"` in a comma locale has a comma as its decimal key,
so a phone reader hit it too.

The browser decides how a number input reads text, from its own language. The
app's locale has been known since ADR-156, and it can differ from the browser's.

## Options considered

1. **Keep `type="number"` and read `valueAsNumber`.** Rejected: the browser has
   already dropped the comma by then, and nothing in the input says it did.
2. **Post the typed text and let the action read it.** Rejected: every action
   would need the locale and a parser, and an action that called `Number()` on
   `45,5` would get `NaN` for input that was right.
3. **A text input read in the app locale, with the number posted through a
   hidden input.** Chosen.

## Decision

`NumericFieldControl`, which both fields render, is a text input with
`inputMode="decimal"`. It reads what is typed with the decimal mark of the app
locale (`useLocale`), from `Intl.NumberFormat#formatToParts`. A point is read as
a decimal mark as well, unless the locale groups thousands with a point, where
`1.234` could mean either. Group separators and exponents are not read.

The field stores a number. Text that does not read as one is stored as `NaN`,
and `validateField` answers `NaN` with `form.notANumber` before any
`clientValidation`, so the submit stops and the text stays as typed. The text
shown is what was typed while it still reads as the stored number; otherwise it
is the stored number written in the locale, so a locale change or a reset
rewrites it.

Once hydrated, the text input has no `name`, and a hidden input posts the stored
number written with a point. Before hydration the text input carries `name`, so
a post without JavaScript sends the text as typed.

## Consequences

- The action receives the same text, such as `45.5`, in every locale while
  JavaScript runs. Without JavaScript it receives the typed text, so the action
  still has to check it.
- The spin buttons and the arrow keys that stepped the value are gone, along
  with the `min`, `max` and `step` attributes. `clientValidation` still checks
  `min` and `max` on submit.
- A value with grouping, such as `1.234,5`, is refused rather than read. A reader
  types `1234,5`.
- The control is a `textbox` to assistive technology, no longer a `spinbutton`.
- The number inputs of the table filters still follow the browser.

## Alternatives considered

- **Read group separators too.** Rejected: in a locale that groups with a point
  and writes decimals with a comma, `45.5` would then read as 455, the bug this
  fixes, only in the other direction.
- **Show the error as soon as the text stops reading.** Rejected for now: no
  other field validates while the reader types, and a half-typed `-` would show
  an error at every negative number.

## References

- [#1772](https://github.com/luciocabrera/lcabrera-stack/issues/1772)
