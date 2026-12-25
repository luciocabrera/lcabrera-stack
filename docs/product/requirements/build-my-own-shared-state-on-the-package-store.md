---
id: build-my-own-shared-state-on-the-package-store
lines:
  - application
persona: application-developer
state: met
packages:
  - ui
  - devkit
requires: []
issues: []
evidence:
  - type: command
    ref: vp run test:ci
  - type: test
    ref: packages/ui/src/hooks/index.test.tsx
  - type: code
    ref: packages/ui/src/hooks/index.ts
  - type: doc
    ref: packages/devkit/assets/skills/store-pattern/SKILL.md
---

# I build my own shared state on the package's store

## Statement

Several components in my application share state that is not a table's. I want to
hold it the way the library holds its own, so a component re-renders only when
the part it shows changes. I do not want to copy the library's internal hooks or
add a second state library to get there.

## Acceptance

- `@lcabrera/ui/hooks` exports what creates a store, what reads one slice of it,
  and what provides it through a context whose state type is a type parameter.
- `vp run api-surface:verify` records all three in `reports/api-surface/ui.txt`.
- A test builds a store from that entry alone and shows that a component does
  not re-render when a field it does not select changes.
- The same test changes a prop that feeds the store and shows that the fields
  the prop does not own keep their values.
- The skill `@lcabrera/devkit` places in my repository says how the pieces fit
  together, and names nothing I do not have.

## Notes

The exports are `useStore`, `useStoreSelector` and `ProvideStoreContext`.

The `command` pointer was checked by breaking the property. Making
`useStoreSelector` subscribe to the whole state fails the no-re-render case, and
removing it from the hooks entry fails every case in the file. Both were
reverted.
