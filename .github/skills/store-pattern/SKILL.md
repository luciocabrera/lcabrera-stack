---
name: store-pattern
description: Build and change shared UI state in a React application with the store pattern from @lcabrera/ui, where a store lives outside React, components read it through selector hooks and write it through action hooks, and a provider owns it. Use when a feature's state is shared by several components, when a Context plus useState tree re-renders too much, when adding a field to an existing store or writing its selector or action, or when reviewing a component that reads a store or a context directly. Not for state one component owns, for data a route loader returns, or for form fields.
user-invocable: true
paths: ['**/contexts/**']
---

# The store pattern

Shared UI state in an application built on `@lcabrera/ui` is held in a store
that lives outside React. Components never hold it in `useState` and never
read it from a plain context value: they subscribe to the slice they render
through a selector hook, and they change it through an action hook. A
provider creates the store once and hands it down through a context that
carries the store, not the state.

The reason is re-renders. A context whose value is the state itself re-renders
every consumer on every change. A store read through `useSyncExternalStore`
re-renders only the components whose selected slice changed, and the compiler
does the rest. The grid in `@lcabrera/ui` runs its filters, sorting, selection
and virtualization this way, and it is the proof that the pattern holds at
size.

The package ships two hooks, a provider wrapper and the store's type. Import them from
`@lcabrera/ui/hooks`:

| Export                | What it is                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useStore`            | Creates the store once for a provider's lifetime: `get`, `set`, `reset`, `subscribe`, `getServerSnapshot`. `set` merges a partial and skips a shallow-equal result. |
| `useStoreSelector`    | Reads one slice of a store through `useSyncExternalStore`, with the server snapshot while rendering on the server and hydrating.                                    |
| `ProvideStoreContext` | Puts a store into a context whose type is erased at the module level, so a generic provider needs no cast.                                                          |
| `TStore`              | The store's type, for the context value and the hooks.                                                                                                              |

If `useStoreSelector` or `ProvideStoreContext` is missing from that import, the
installed `@lcabrera/ui` is older than the export: upgrade it rather than
writing your own copy.

## The six rules

1. **Components read through selectors and write through actions.** No
   `store.get()`, `store.set()` or context read in a `*.component.tsx` file.
2. **The context carries the store.** Its value is the store and whatever
   refs the actions need, never the state. The state changes; the context
   value does not. The examples write it as `value={{ cartStore }}`, which
   React Compiler keeps as one object between renders. Without the compiler,
   wrap it in `useMemo`, or every consumer re-renders with the provider.
3. **A selector is a pure read with a stable result.** It takes the state and
   returns the same reference every time until the slice changes. Select a field
   or compute a primitive. A selector that builds an object or an array on each
   call never settles: React warns that "The result of getSnapshot should be
   cached" and stops the render with "Maximum update depth exceeded". Select the
   field and derive the new value in the component.
4. **An action owns its writes and its side effects.** Timers, storage,
   fetches and cross-store writes happen in actions, not in components.
5. **One snapshot per store per action run.** Call `store.get()` once at the
   top of the action, assign it, and read every field from that snapshot.
6. **A new field comes with its selector, its action and their tests.** A
   field nobody can read or write is a field nobody can review.

## Where each piece lives

One folder per store, named after the domain it holds:

```
src/contexts/Cart/
  Cart.types.ts              the state type and the context value type
  Cart.constants.ts          the initial state
  Cart.context.ts            createContext<CartContextValue | undefined>(undefined)
  Cart.provider.tsx          creates the store, renders the context
  useCartContextValue.hook.ts   reads the context, throws outside the provider
  useCartStore.hook.ts       the selector hook: useStoreSelector over this store
  selectors/                 one file per read: useGetCartItems, useGetCartTotal
  actions/                   one file per write: useAddToCartAction, useClearCartAction
  index.ts                   exports the provider, the selectors and the actions
```

The provider, the context and the two infrastructure hooks are the only files
that touch the store itself. Everything else goes through them.

## The pieces, in code

The state and the context value:

```ts
import type { TStore } from '@lcabrera/ui/hooks';

export type CartItem = { readonly id: string; readonly quantity: number };

export type CartState = {
  readonly items: readonly CartItem[];
  readonly isOpen: boolean;
};

export type CartContextValue = {
  readonly cartStore: TStore<CartState>;
};
```

The provider creates the store once and gives the context the store:

```tsx
import { useStore } from '@lcabrera/ui/hooks';
import { INITIAL_CART_STATE } from './Cart.constants';
import { CartContext } from './Cart.context';

export const CartProvider = ({ children }: CartProviderProps) => {
  const cartStore = useStore(INITIAL_CART_STATE);

  return <CartContext value={{ cartStore }}>{children}</CartContext>;
};
```

The context-value hook is the one place that reads the context, and it fails
loudly outside the provider:

```ts
import { use } from 'react';
import { CartContext } from './Cart.context';

export const useCartContextValue = () => {
  const context = use(CartContext);
  if (context === undefined) {
    throw new Error('useCartContextValue must be used within CartProvider');
  }
  return context;
};
```

The selector hook subscribes to one slice:

```ts
import { useStoreSelector } from '@lcabrera/ui/hooks';
import type { CartState } from './Cart.types';
import { useCartContextValue } from './useCartContextValue.hook';

export const useCartStore = <TSelected>(
  selector: (state: CartState) => TSelected,
) => {
  const { cartStore } = useCartContextValue();
  return useStoreSelector({ selector, store: cartStore });
};
```

A selector and an action, each in its own file:

```ts
export const useGetCartItems = () => useCartStore((state) => state.items);
```

```ts
export const useAddToCartAction = () => {
  const { cartStore } = useCartContextValue();

  return (item: CartItem) => {
    const state = cartStore.get();
    const existing = state.items.find((candidate) => candidate.id === item.id);
    const items = existing
      ? state.items.map((candidate) =>
          candidate.id === item.id
            ? { ...candidate, quantity: candidate.quantity + item.quantity }
            : candidate,
        )
      : [...state.items, item];

    cartStore.set({ items, isOpen: true });
  };
};
```

And the component, which knows neither the store nor the context:

```tsx
export const CartBadge = () => {
  const items = useGetCartItems();
  const addToCart = useAddToCartAction();

  return (
    <Button onClick={() => addToCart({ id: 'sample', quantity: 1 })}>
      {items.length}
    </Button>
  );
};
```

## Props that feed a store

`useStore` reads its initial state once, so a prop that changes later does not
reach the store by itself. When a prop must keep driving a field, write it from
an effect in the provider that depends on that prop and the store, and on
nothing else:

```tsx
export const CartProvider = ({ children, items }: CartProviderProps) => {
  const cartStore = useStore<CartState>({ isOpen: false, items });

  useEffect(() => {
    cartStore.set({ items });
  }, [cartStore, items]);

  return <CartContext value={{ cartStore }}>{children}</CartContext>;
};
```

`set` merges, so the fields the prop does not own keep what the user changed.
The effect runs when `items` is a new reference: a parent that builds the array
inline on every render overwrites the user's changes on every render.

## A generic provider

A provider whose state type is a type parameter cannot create a typed context
at the module level, because `createContext` is not generic there. Erase the
type on the context and let `ProvideStoreContext` put the typed value in:

```tsx
import { ProvideStoreContext, useStore } from '@lcabrera/ui/hooks';

export const ListProvider = <TRow,>({
  children,
  rows,
}: ListProviderProps<TRow>) => {
  const listStore = useStore<ListState<TRow>>({ rows, selected: [] });

  return (
    <ProvideStoreContext context={ListContext} value={{ listStore }}>
      {children}
    </ProvideStoreContext>
  );
};
```

The hook that reads `ListContext` casts the erased value back to
`ListContextValue<TRow>` in one place; nothing else in the folder casts.

## Splitting a store

One store per domain is the default. Split it when two parts of the state
change at different rates or live for different lengths of time: a grid's
column configuration changes on a click while its rows change on every page
fetch, so they sit in two stores behind two providers, and a column header
re-rendering on a row fetch is the bug the split prevents. Nest the provider
that lives longest outermost. A split that follows the component tree rather
than the rate of change is the wrong split.

## Review checklist

- No `*.component.tsx` file imports the context, the context-value hook or the
  store.
- No `store.get()` or `store.set()` outside `actions/` and the provider.
- Each action reads `store.get()` once and keeps the snapshot.
- Each selector returns a stable reference for an unchanged slice.
- Every state field has a selector, every write has an action, and both have
  a test.
- Providers nest by lifetime, longest outermost.

## What the pattern is not

- **Not for one component's state.** A toggle a single component owns is
  `useState`.
- **Not for route data.** What a loader returns is read through the router's
  hooks; a store holds what the user changes after the page loads.
- **Not for form fields.** A form's values belong to its form state.
- **Not another state library.** The package ships the store; the
  application adds no Redux, Zustand or Jotai beside it.
