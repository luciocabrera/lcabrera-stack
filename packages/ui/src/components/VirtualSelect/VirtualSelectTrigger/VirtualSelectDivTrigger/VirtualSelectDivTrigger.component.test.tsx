// @vitest-environment jsdom

import type { RefObject } from 'react';

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

const { metaState, setMetaState } = vi.hoisted(() => {
  const initialMetaState = {
    isAlwaysOpen: false,
    isInert: false,
  };
  const state = { current: { ...initialMetaState } };

  return {
    metaState: state,
    setMetaState: (next: Partial<typeof initialMetaState>) => {
      state.current = { ...initialMetaState, ...next };
    },
  };
});

vi.mock('#ui/components/VirtualList/contexts/list/selectors', () => ({
  useGetIsTopAttached: () => false,
}));

vi.mock('../../contexts/meta/selectors', () => ({
  useGetAttachedEdge: () => undefined,
  useGetIsAlwaysOpen: () => metaState.current.isAlwaysOpen,
  useGetIsDisabled: () => false,
  useGetIsInert: () => metaState.current.isInert,
  useGetIsOpen: () => false,
}));

import { VirtualSelectDivTrigger } from './VirtualSelectDivTrigger.component';

const createControlProps = () =>
  ({
    'aria-controls': 'listbox-id',
    'aria-describedby': 'hint',
    'aria-disabled': false,
    'aria-expanded': false,
    'aria-haspopup': 'listbox',
    'aria-invalid': undefined,
    'aria-labelledby': undefined,
    id: 'trigger-id',
    onClick: vi.fn(),
    onKeyDown: vi.fn(),
  }) as const;

const createTriggerRef = () =>
  ({
    current: undefined,
  }) as RefObject<HTMLButtonElement | HTMLDivElement | undefined>;

beforeEach(() => {
  setMetaState({});
});

afterEach(() => {
  cleanup();
});

describe('VirtualSelectDivTrigger', () => {
  it('renders an interactive div with listbox aria wiring and assigns the ref', () => {
    const triggerRef = createTriggerRef();

    render(
      <VirtualSelectDivTrigger
        controlProps={createControlProps()}
        hasTags={false}
        triggerRef={triggerRef}
      >
        <span>Alpha</span>
      </VirtualSelectDivTrigger>,
    );

    const trigger = screen.getByRole('button');

    expect(trigger.tagName).toBe('DIV');
    expect(trigger.getAttribute('aria-controls')).toBe('listbox-id');
    expect(trigger.getAttribute('aria-disabled')).toBe('false');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-haspopup')).toBe('listbox');
    expect(trigger.getAttribute('tabindex')).toBe('0');
    expect(triggerRef.current).toBe(trigger);
    expect(screen.getByText('Alpha').textContent).toBe('Alpha');
  });

  it('hands clicks and keys to the handlers it was given', () => {
    const controlProps = createControlProps();

    render(
      <VirtualSelectDivTrigger
        controlProps={controlProps}
        hasTags={false}
        triggerRef={createTriggerRef()}
      >
        <span>Alpha</span>
      </VirtualSelectDivTrigger>,
    );

    const trigger = screen.getByRole('button');

    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: 'Enter' });

    expect(controlProps.onClick).toHaveBeenCalledTimes(1);
    expect(controlProps.onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('leaves the tab order while inert', () => {
    setMetaState({ isInert: true });

    render(
      <VirtualSelectDivTrigger
        controlProps={createControlProps()}
        hasTags={false}
        triggerRef={createTriggerRef()}
      >
        <span>Alpha</span>
      </VirtualSelectDivTrigger>,
    );

    expect(screen.getByRole('button').getAttribute('tabindex')).toBe('-1');
  });

  it('renders a static non-interactive shell when always open', () => {
    setMetaState({ isAlwaysOpen: true });
    const triggerRef = createTriggerRef();

    const { container } = render(
      <VirtualSelectDivTrigger
        controlProps={createControlProps()}
        hasTags={false}
        triggerRef={triggerRef}
      >
        <span>Alpha</span>
      </VirtualSelectDivTrigger>,
    );

    const trigger = container.firstChild as HTMLDivElement | null;

    expect(trigger?.tagName).toBe('DIV');
    expect(trigger?.getAttribute('role')).toBeNull();
    expect(trigger?.getAttribute('aria-expanded')).toBeNull();
    expect(trigger?.getAttribute('aria-labelledby')).toBeNull();
    expect(triggerRef.current).toBe(trigger);
    expect(screen.getByText('Alpha').textContent).toBe('Alpha');
  });

  it('lays out a row of tags differently from an empty trigger', () => {
    const { rerender } = render(
      <VirtualSelectDivTrigger
        controlProps={createControlProps()}
        hasTags={false}
        triggerRef={createTriggerRef()}
      >
        <span>Alpha</span>
      </VirtualSelectDivTrigger>,
    );
    const emptyClassName = screen.getByRole('button').className;

    rerender(
      <VirtualSelectDivTrigger
        controlProps={createControlProps()}
        hasTags
        triggerRef={createTriggerRef()}
      >
        <span>Alpha</span>
      </VirtualSelectDivTrigger>,
    );

    expect(screen.getByRole('button').className).not.toBe(emptyClassName);
  });
});
