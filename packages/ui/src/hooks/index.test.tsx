// @vitest-environment jsdom

import type { ReactNode } from 'react';

import { act, renderHook } from '@testing-library/react';
import { createContext, use, useEffect } from 'react';
import { describe, expect, it } from 'vite-plus/test';

import type { TStore } from '#ui/hooks';

import { ProvideStoreContext, useStore, useStoreSelector } from '#ui/hooks';

type CartContextValue = {
  readonly cartStore: TStore<CartState>;
};

type CartItem = { readonly id: string; readonly quantity: number };

type CartProviderProps = {
  readonly children: ReactNode;
  readonly items: readonly CartItem[];
};

type CartState = {
  readonly isOpen: boolean;
  readonly items: readonly CartItem[];
};

const PEN = { id: 'pen', quantity: 1 } as const;
const NO_ITEMS: readonly CartItem[] = [];

const CartContext = createContext<CartContextValue | undefined>(undefined);

const CartProvider = ({ children, items }: CartProviderProps) => {
  const cartStore = useStore<CartState>({ isOpen: false, items });

  useEffect(() => {
    cartStore.set({ items });
  }, [cartStore, items]);

  return (
    <ProvideStoreContext context={CartContext} value={{ cartStore }}>
      {children}
    </ProvideStoreContext>
  );
};

const useCartContextValue = () => {
  const context = use(CartContext);
  if (context === undefined) throw new Error('outside CartProvider');
  return context;
};

const useCartStore = <TSelected,>(selector: (state: CartState) => TSelected) =>
  useStoreSelector({ selector, store: useCartContextValue().cartStore });

const renderCart = () => {
  const renders = { count: 0 };
  const props = { items: NO_ITEMS };

  const { rerender, result } = renderHook(
    () => {
      renders.count += 1;
      return {
        items: useCartStore((state) => state.items),
        store: useCartContextValue().cartStore,
      };
    },
    {
      wrapper: ({ children }) => (
        <CartProvider items={props.items}>{children}</CartProvider>
      ),
    },
  );

  const setItemsProp = (items: readonly CartItem[]) => {
    props.items = items;
    rerender();
  };

  return { renders, result, setItemsProp };
};

describe('a store built from the public hooks entry', () => {
  it('gives a component under the provider the slice it selects', () => {
    const { result } = renderCart();

    act(() => {
      result.current.store.set({ items: [PEN] });
    });

    expect(result.current.items).toEqual([PEN]);
  });

  it('does not re-render a component when another field changes', () => {
    const { renders, result } = renderCart();
    const rendersBefore = renders.count;

    act(() => {
      result.current.store.set({ isOpen: true });
    });

    expect(renders.count).toBe(rendersBefore);
  });

  it('follows a changed prop and keeps the fields the prop does not own', () => {
    const { result, setItemsProp } = renderCart();
    act(() => {
      result.current.store.set({ isOpen: true });
    });

    setItemsProp([PEN]);

    expect(result.current.store.get()).toEqual({ isOpen: true, items: [PEN] });
  });
});
