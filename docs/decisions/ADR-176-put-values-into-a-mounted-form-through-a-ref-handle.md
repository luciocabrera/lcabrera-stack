---
governs:
  - ui
---

# ADR-176 — Put values into a mounted Form through a ref handle, not a controlled prop

**Status:** Accepted

## Context

`Form` reads `initialValues` once, when it mounts, and after that only a person
editing a field changes its values. An editor that keeps a copy of unsaved work,
or that offers a choice after a save conflict, has to put values in after
mount: the restored copy, or the version the person chose. #1972 asked for
that as its second item and left the shape open between a handle and a
controlled `values` prop.

`FormProvider` already re-syncs three props when their identity changes:
`serverErrors`, `mode` and `fields`. A host that builds `serverErrors` on every
render costs a repeated answer at worst; the Focus After a Failed Submit
section of the Form `ARCHITECTURE.md` describes the guard for it.

## Options considered

1. **A `values` prop, applied when its identity changes**, on the terms the
   provider gives `serverErrors`. Rejected: a host that writes the object inline
   (`values={{ ...draft }}`) passes a new identity on every render, so every
   render replaces the values, and what the person typed since the last render
   is lost. With `serverErrors` the same mistake repeats an error message; here
   it destroys input, with no message.
2. **A fully controlled `values` prop with `onValuesChange`**, the form holding
   no values of its own. Rejected: every keystroke would re-render the host and
   the whole field tree through it, where the store now re-renders only the
   edited field, and every existing consumer is uncontrolled.
3. **A `ref` handle with `setValues(values)` and `reset(values?)`.** Chosen.
   Putting values in is an event (a restore, a choice), and a call has no
   identity to get wrong.

## Decision

`Form` takes `ref?: Ref<FormHandle<TValues>>`, as a prop, as React 19 passes it.
`FormHandle` has two methods:

- `setValues(values)` replaces the given fields' values and drops their errors.
  The dirty baseline stays, so an `edit` form is dirty wherever the new values
  differ from what it mounted with.
- `reset(values?)` replaces the values and the baseline, filling the fields
  left out the way mount fills them (`getInitialValues`), and drops every
  error. With no argument it goes back to the baseline.

Neither calls `onValuesChange`: the write is the application's own.

The methods are the store actions `useSetFormValues` and `useResetFormValues`.
A private `FormHandle` component, rendered by `Form` inside `FormProvider` and around `FormBody`, binds
them to the ref with `useImperativeHandle`, so the provider stays the place that
creates the stores and the actions stay the only writers.

## Consequences

- A host needs a ref and calls the handle from an event handler or an effect.
  The handle is empty during the server render and until the form commits.
- `reset(values)` with some fields left out fills them with their defaults, not
  with what they hold now. A host that wants to keep them passes them, or calls
  `setValues`.
- There is still no way to pass values in during render. A host that has them
  before mount keeps passing `initialValues`.
- The handle is the first `useImperativeHandle` in `@lcabrera/ui`, so a reader
  meets the pattern here first.

## References

- #1972 (item 2), #1995
- [ADR-005](./ADR-005-form-component.md)
