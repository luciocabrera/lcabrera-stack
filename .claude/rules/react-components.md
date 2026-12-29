---
paths: ['**/*.tsx', '**/*.jsx', '**/*.stylex.ts']
---

# React Component Standards

> For React 19 hook and compiler patterns, invoke the `react-19` skill; for shared state, the `store-pattern` skill. Before writing a table, a form control, a dialog or a loader helper, invoke `lcabrera-packages`: an installed package may already ship it. If the repository keeps an `INVENTORY.md`, read the nearest one first.

## Component File Structure (Bundle Pattern)

Every component gets its own directory:

```
ComponentName/
├── ComponentName.component.tsx  # Implementation
├── ComponentName.types.ts       # Type definitions
├── ComponentName.stylex.ts      # StyleX styles
├── ComponentName.test.tsx       # Tests (colocated)
└── index.ts                     # Barrel export (public API)
```

## Component Declaration

```typescript
type ButtonProps = {
  readonly disabled?: boolean;
  readonly label: string;
  readonly onClick: () => void;
};

export const Button = ({ disabled = false, label, onClick }: ButtonProps) => {
  return <button disabled={disabled} onClick={onClick}>{label}</button>;
};
```

## Barrel Files

Each **public** directory exposes a controlled API via `index.ts`. Use explicit named exports, never `export *`.

```typescript
export { Button } from './Button';
// Props type re-export ONLY when an external consumer actually imports it:
export type { ButtonProps } from './Button.types';
```

- Re-export a Props/aux type from the barrel **only when it is consumed externally**. Internal consumers import types directly from the `.types.ts` file.
- Private delegates (subcomponents/utils consumed only inside their parent module) are imported via direct file paths and get **no** `index.ts` — nobody imports through a deep implementation barrel.

## Props Naming

| Type                | Pattern                | Example                       |
| ------------------- | ---------------------- | ----------------------------- |
| Event handler props | `on[Event]`            | `onClick`, `onSave`           |
| Internal handlers   | `handle[Event]`        | `handleClick`, `handleSubmit` |
| Boolean props       | `is/has/should[State]` | `isLoading`, `hasError`       |
| Render props        | `render[Thing]`        | `renderHeader`, `renderEmpty` |

## Props Typing — which React helper to use

Two shapes, decided by one question: **does this component wrap a native element?**

| Situation                                                         | Use                                              | Why                                                                                                                                                    |
| ----------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Wraps a native element (`button`, `div`, `nav`, `input`…)         | `ComponentPropsWithoutRef<'x'> & { readonly … }` | Inherits every native attribute, so `className`/`disabled`/`onClick` are never re-declared by hand — and `children` comes with it via `HTMLAttributes` |
| Same, but forwards a ref                                          | `ComponentPropsWithRef<'x'>`                     | Adds the correct `ref` type for that element                                                                                                           |
| No native element to extend (providers, shells, context wrappers) | `{ readonly children: ReactNode }`               | Nothing to inherit, so declare it — **required and `readonly`**                                                                                        |
| Children genuinely optional                                       | `{ readonly children?: ReactNode }`              | `?` is about optionality; it never replaces `readonly`                                                                                                 |

```typescript
// ✅ wraps <div> — children inherited, extras readonly
type CardProps = ComponentPropsWithoutRef<'div'> & {
  readonly padding?: CardPadding;
};

// ✅ narrowing an inherited member is fine
type ButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'onClick'> & {
  readonly onClick?: () => void;
};

// ✅ no native element — declare children yourself
type AppProvidersProps = {
  readonly children: ReactNode;
};
```

**Do not use React's `PropsWithChildren`.** It expands to
`P & { children?: ReactNode | undefined }` — children becomes **optional** and
loses **`readonly`**, so it breaks the `readonly` rule and silently makes children
optional on components that cannot render without them.

**Every member a props type declares is `readonly`** — the
`readonly-props` rule in `@lcabrera/eslint-plugin` checks and fixes it. Members inherited through an
intersection with a React type are React's, not ours, and are not checked.

## Composition Over Big JSX Blocks

Prefer composition (children, slots) over props-driven configuration to avoid prop explosion.

**Split as you go, not after the fact.** The goal is to never need a "break this component up" refactor because it grew unmanageable. Composing small pieces from the start is cheaper than extracting them later.

Stop and split into sub-components/hooks/slots as soon as any of these show up:

- The render function nests more than ~2 levels of conditional or mapped JSX.
- A single component file mixes more than one concern (e.g. data-fetching wiring + layout + a `.map()` producing multi-element rows).
- You're about to pass more than ~6-8 props to configure different "modes" of one component — that's a sign the modes should be separate components instead.
- The function body is approaching ~60 lines — smaller, single-purpose components are also easier to unit test and reuse independently.

**Simple case — flat composition.** A thin root component (`Card`) plus independent sibling sub-components (`CardHeader`, `CardTitle`, `CardBody`, `CardFooter`), each in its own bundle directory with its own types, styles and tests, composed by the consumer rather than configured through props.

**Complex, stateful case — split contexts and a deep component tree.** Split the state across narrow providers instead of one giant context, and render a deep tree of single-purpose components (`OrdersTable` → `OrdersHeader` → `OrdersHeaderCell`) instead of one component branching on every feature flag. Invoke the `store-pattern` skill before adding a store, context, selector or action.

**Store wiring ownership — no selector or action prop drilling.** Never call a selector or action hook in a parent just to pass the results into a child as props. The hooks belong in the component that renders the data, which then takes no props beyond presentation flags like `isBusy`; a composite section is a thin shell of those components, and a shared presentational component gets a small store-connected wrapper as its local owner.

## Lists and Tables

A list is any set of rows a person reads, sorts, filters or acts on. Build it with the `Table` from `@lcabrera/ui` where that package is installed, never with a `<table>` written by hand. The `lcabrera-packages` skill names the options that meet the points below.

Go through this checklist for **every** list the change touches, not only the one the request shows. Look at the list on a wide screen and at phone width, with a long value, an empty value and no rows at all. Report each point you could not meet, and why.

- [ ] **Layout.** Rows show as a table when there is room and as cards when there is not. The width of the list decides, not the width of the window.
- [ ] **Row actions.** Actions sit in their own column at the right edge, never under a value or inside a data column. One action is a visible button. Two or more go in one ⋮ menu. On a card the menu is in the title row, and a single button is under the fields.
- [ ] **Long values.** No cell grows with its content. It shows a short form, such as a count, the first two names or the start of the text, and the full details open in a side panel.
- [ ] **Sorting.** Every column with a meaningful order can be sorted. The sort covers all matching rows, not only the loaded page. A column the query cannot sort is marked as not sortable.
- [ ] **Filters.** A list has one filter state and one sort state, and every control reads and writes those. Where a page keeps a filter form of its own, the table does not offer a second filter on the same columns.
- [ ] **Empty values.** A missing value looks the same in every column, and never shows as the text `null`, `undefined` or `NaN`. A list without rows says so.
- [ ] **Alignment.** Numbers and amounts line up at the end of their column, and the header lines up with its values.

## React 19 Mandatory Rules

- **Always `use()`, never `useContext()`** — `use()` is conditional-safe and supports Promises; `useContext` is not used.
- **Single store snapshot per action** — call `store.get()` exactly once per execution, assign to a const, read all properties from it.
- **React Compiler owns memoization** — write plain, correct code and let it
  memoize.
  That covers inline handlers: an `onClick={() => handler(id)}` arrow in JSX is
  the idiomatic form here, not a reference to hoist. Reach for `useCallback` /
  `useMemo` only when the identity of a value is semantically load-bearing, and
  for nothing else.
- **A component must be correct without the compiler** — the compiler skips
  `node_modules`, so a component shipped as source in an installed package runs
  uncompiled unless the application opts in. Treat memoization as speed only: a
  component that works only because a value or a render was memoized is a defect.

## Styling — StyleX Only

- **All styling uses StyleX.** No inline styles, no CSS modules, no styled-components, no Tailwind.
- Styles live in `*.stylex.ts` files alongside their component.
- Use design tokens instead of hardcoded values: the application's own, or the ones `@lcabrera/ui` exports under `@lcabrera/ui/design-system/tokens/`.
- Change how a component from `@lcabrera/ui` looks through its `customStylex` prop or a theme over its tokens, never through a copy of the component.

```typescript
// Component.stylex.ts
import * as stylex from '@stylexjs/stylex';
import { spacing, borderRadius } from '@lcabrera/ui/design-system/tokens/base.stylex';
import { colors } from '@lcabrera/ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  base: { padding: spacing.md, borderRadius: borderRadius.md },
  primary: { backgroundColor: colors.brandPrimary },
  disabled: { opacity: 0.5, cursor: 'not-allowed' },
});

// Component.tsx
<button {...stylex.props(styles.base, variant === 'primary' && styles.primary)} />
```

### Forbidden

- `style={...}` (inline styles) — runtime cost, no type safety
- CSS Modules, Styled Components, Tailwind — a second styling system beside the first

## Reuse Before Building — Avoid Hidden Duplication

Before creating a component, hook or util, look for one that covers the need, in the installed packages and in the application. If something covers it, use it; if something almost covers it, make that more generic instead of forking a near-copy. Build something new only when neither is a reasonable fit.

**Watch for semantic duplication, not only structural duplication.** Clone detection catches identical code. It does not catch two hooks with different names that solve the same problem through different mechanisms, such as one that writes a preference to `document.cookie` and another that posts it to an action.

- **Search by behavior, not by name.** Before writing a persistence, formatting or derivation helper, search for the domain noun (`Cookie`, `Storage`, `Persist`) and read what each match does, not only its signature.
- **Prefer a parameter over a fork.** Two pieces of logic that do the same job differently become one utility or hook with a parameter for the variation.
- **Say so when you see it.** Divergent logic with one purpose, found while changing a file for another reason, gets reported, and collapsed where the change allows it. Do not add another variant beside it.
