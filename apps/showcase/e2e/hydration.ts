/**
 * React puts its keys on an element while it renders the hydration, before the
 * commit, and an edit made in between is lost. So this waits for the commit,
 * after which the root's current state is no longer dehydrated.
 */
import type { Page } from '@playwright/test';

type Fiber = {
  readonly memoizedState?: null | { readonly isDehydrated?: boolean };
  readonly return?: Fiber | null;
  readonly stateNode: { readonly current?: Fiber };
};

export const waitForHydration = (page: Page, selector: string) =>
  page.waitForFunction((target) => {
    const entry = Object.entries(document.querySelector(target) ?? {}).find(
      ([key]) => key.startsWith('__reactFiber'),
    );
    if (!entry) return false;

    let root = entry[1] as Fiber;
    while (root.return) root = root.return;

    return root.stateNode.current?.memoizedState?.isDehydrated === false;
  }, selector);
