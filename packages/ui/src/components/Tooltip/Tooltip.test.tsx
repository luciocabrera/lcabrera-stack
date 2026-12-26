// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { Tooltip } from './Tooltip.component';
import { HALF_ARROW, TRANSITION_DURATION_MS } from './Tooltip.constants';

// oxlint-disable-next-line typescript-eslint/unbound-method -- Saving prototype method for teardown restore; binding would create a new function and break restoration (Oxlint rule: ESLint has no `typescript-eslint/` prefix, so it read this as unused)
const savedShowPopover = HTMLElement.prototype.showPopover;
// oxlint-disable-next-line typescript-eslint/unbound-method -- Saving prototype method for teardown restore; binding would create a new function and break restoration (Oxlint rule: ESLint has no `typescript-eslint/` prefix, so it read this as unused)
const savedHidePopover = HTMLElement.prototype.hidePopover;
const popoverMocksRef: {
  current: {
    readonly hidePopoverMock: ReturnType<typeof vi.fn>;
    readonly showPopoverMock: ReturnType<typeof vi.fn>;
  };
} = {
  current: {
    hidePopoverMock: vi.fn(),
    showPopoverMock: vi.fn(),
  },
};

afterEach(() => {
  HTMLElement.prototype.showPopover = savedShowPopover;
  HTMLElement.prototype.hidePopover = savedHidePopover;
  cleanup();
});

beforeEach(() => {
  vi.useFakeTimers();
  popoverMocksRef.current = {
    hidePopoverMock: vi.fn(),
    showPopoverMock: vi.fn(),
  };
  HTMLElement.prototype.showPopover = popoverMocksRef.current
    .showPopoverMock as HTMLElement['showPopover'];
  HTMLElement.prototype.hidePopover = popoverMocksRef.current
    .hidePopoverMock as HTMLElement['hidePopover'];
  vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation(
    (callback: FrameRequestCallback) => {
      callback(0);
      return 1;
    },
  );
});

describe('Tooltip', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders children', () => {
    render(
      <Tooltip content='Helpful tooltip'>
        <button type='button'>Hover me</button>
      </Tooltip>,
    );
    expect(screen.getByRole('button', { name: 'Hover me' })).not.toBeNull();
  });

  it('renders tooltip content with role tooltip', () => {
    render(
      <Tooltip content='This is a tooltip'>
        <span>Target</span>
      </Tooltip>,
    );
    const tooltip = screen.getByRole('tooltip', { hidden: true });
    expect(tooltip.textContent).toContain('This is a tooltip');
  });

  it('shows popover when trigger receives focus', () => {
    const showPopoverSpy = vi.fn();
    HTMLElement.prototype.showPopover = showPopoverSpy;

    render(
      <Tooltip content='Focus tooltip'>
        <button type='button'>Focus me</button>
      </Tooltip>,
    );

    const triggerSpan = document.querySelector('[aria-describedby]');
    if (triggerSpan === null) {
      throw new Error('Expected tooltip trigger to exist');
    }

    fireEvent.focus(triggerSpan);
    expect(showPopoverSpy).toHaveBeenCalled();
  });

  it('adds keyboard semantics for non-interactive children and hides on Escape', () => {
    const hidePopoverSpy = vi.fn();
    HTMLElement.prototype.hidePopover = hidePopoverSpy;

    render(
      <Tooltip content='Keyboard tooltip'>
        <span>Open tooltip</span>
      </Tooltip>,
    );

    const trigger = screen.getByRole('button', { name: 'Open tooltip' });

    fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(popoverMocksRef.current.showPopoverMock).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(trigger, { key: 'Escape' });
    vi.advanceTimersByTime(TRANSITION_DURATION_MS);

    expect(hidePopoverSpy).toHaveBeenCalledTimes(1);
  });

  it('does not add button semantics when the child is already interactive', () => {
    render(
      <Tooltip content='Native tooltip'>
        <button type='button'>Native action</button>
      </Tooltip>,
    );

    const triggerSpan = document.querySelector('[aria-describedby]');
    expect(triggerSpan?.getAttribute('role')).toBeNull();
    expect(triggerSpan?.getAttribute('tabindex')).toBeNull();
  });
});

const tree = (isOpen?: boolean) => (
  <Tooltip content='Whole text' isOpen={isOpen}>
    <span>Cut text</span>
  </Tooltip>
);

const getParts = () => {
  const tooltip = screen.getByRole('tooltip', { hidden: true });

  return {
    tooltip,
    trigger: tooltip.previousElementSibling ?? document.body,
  };
};

const readTrigger = (trigger: Element) =>
  ['role', 'tabindex', 'aria-describedby'].map((name) =>
    trigger.getAttribute(name),
  );

describe('Tooltip opened by its container', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('adds no role, tab stop, keyboard handling, description or accessible text of its own', () => {
    const { rerender } = render(tree(false));
    const { tooltip, trigger } = getParts();

    expect(readTrigger(trigger)).toEqual([null, null, null]);
    expect(tooltip.getAttribute('aria-hidden')).toBe('true');
    expect(fireEvent.keyDown(trigger, { key: 'Enter' })).toBe(true);
    expect(popoverMocksRef.current.showPopoverMock).not.toHaveBeenCalled();

    rerender(tree());

    expect(readTrigger(trigger)).toEqual(['button', '0', tooltip.id]);
    expect(tooltip.getAttribute('aria-hidden')).toBeNull();
  });

  it('shows while it is open, and hides once it closes and the transition has run', () => {
    const { rerender } = render(tree(false));
    const { tooltip } = getParts();
    const closedClass = tooltip.className;

    rerender(tree(true));

    expect(popoverMocksRef.current.showPopoverMock.mock.contexts).toEqual([
      tooltip,
    ]);
    expect(tooltip.className).not.toBe(closedClass);

    rerender(tree(false));

    expect(tooltip.className).toBe(closedClass);

    vi.advanceTimersByTime(TRANSITION_DURATION_MS - 1);

    expect(popoverMocksRef.current.hidePopoverMock).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);

    expect(popoverMocksRef.current.hidePopoverMock.mock.contexts).toEqual([
      tooltip,
    ]);
  });

  it('leaves a popover it was showing alone once it unmounts', () => {
    const { unmount } = render(tree(true));

    expect(popoverMocksRef.current.showPopoverMock.mock.contexts).toEqual([
      getParts().tooltip,
    ]);

    unmount();
    vi.advanceTimersByTime(TRANSITION_DURATION_MS);

    expect(popoverMocksRef.current.hidePopoverMock).not.toHaveBeenCalled();
  });

  it('stays shown when the pointer leaves while it is open', () => {
    render(tree(true));

    const { tooltip, trigger } = getParts();
    const openClass = tooltip.className;

    fireEvent.mouseEnter(trigger);
    fireEvent.mouseLeave(trigger);
    vi.advanceTimersByTime(TRANSITION_DURATION_MS);

    expect(popoverMocksRef.current.hidePopoverMock).not.toHaveBeenCalled();
    expect(tooltip.className).toBe(openClass);
  });
});

type PointerAfterClose = {
  readonly events: readonly ('mouseEnter' | 'mouseLeave')[];
  readonly hides: readonly string[];
  readonly title: string;
};

const modelPopoverState = () => {
  const shown = new WeakSet<Element>();

  popoverMocksRef.current.showPopoverMock.mockImplementation(function show(
    this: Element,
  ) {
    if (shown.has(this)) {
      throw new DOMException('Already showing', 'InvalidStateError');
    }

    shown.add(this);
  });
  popoverMocksRef.current.hidePopoverMock.mockImplementation(function hide(
    this: Element,
  ) {
    if (!shown.has(this)) {
      throw new DOMException('Not showing', 'InvalidStateError');
    }

    shown.delete(this);
  });
};

const readOutcomes = () =>
  [
    popoverMocksRef.current.showPopoverMock,
    popoverMocksRef.current.hidePopoverMock,
  ].map(({ mock }) => mock.results.map(({ type }) => type));

describe('Tooltip on a browser that throws when a popover is shown or hidden twice', () => {
  beforeEach(modelPopoverState);

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows once when it opens over a hide the pointer had started', () => {
    const { rerender } = render(tree(false));
    const { trigger } = getParts();

    fireEvent.mouseEnter(trigger);
    fireEvent.mouseLeave(trigger);
    rerender(tree(true));
    vi.advanceTimersByTime(TRANSITION_DURATION_MS);

    expect(readOutcomes()).toEqual([['return'], []]);
  });

  it('shows once when the pointer arrives while it is open', () => {
    render(tree(true));

    expect(readOutcomes()).toEqual([['return'], []]);

    fireEvent.mouseEnter(getParts().trigger);

    expect(readOutcomes()).toEqual([['return'], []]);
  });

  it.each<PointerAfterClose>([
    {
      events: ['mouseLeave'],
      hides: ['return'],
      title:
        'hides once when it closes and the pointer leaves before the transition has run',
    },
    {
      events: ['mouseLeave', 'mouseEnter'],
      hides: [],
      title:
        'stays shown when the pointer comes back before the hide its closing started has run',
    },
  ])('$title', ({ events, hides }) => {
    const { rerender } = render(tree(true));
    const { trigger } = getParts();

    expect(readOutcomes()).toEqual([['return'], []]);

    fireEvent.mouseEnter(trigger);
    rerender(tree(false));
    for (const event of events) fireEvent[event](trigger);
    vi.advanceTimersByTime(TRANSITION_DURATION_MS);

    expect(readOutcomes()).toEqual([['return'], hides]);
  });

  it('shows and hides once when focus and the pointer both reach and leave a tooltip its container does not open', () => {
    render(tree());
    const { trigger } = getParts();

    fireEvent.focus(trigger);
    fireEvent.mouseEnter(trigger);
    fireEvent.blur(trigger);
    vi.advanceTimersByTime(TRANSITION_DURATION_MS);
    fireEvent.mouseLeave(trigger);
    vi.advanceTimersByTime(TRANSITION_DURATION_MS);

    expect(readOutcomes()).toEqual([['return'], ['return']]);
  });
});

describe('Tooltip opened by its container after a hover', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('measures its arrow against the trigger when it opens, as a hover does', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
      function rect(this: Element) {
        const left = this.getAttribute('role') === 'tooltip' ? 50 : 100;

        return DOMRect.fromRect({ height: 20, width: 100, x: left, y: 0 });
      },
    );

    const { rerender } = render(tree(false));
    const { tooltip } = getParts();

    rerender(tree(true));

    expect(tooltip.firstElementChild?.getAttribute('style')).toContain(
      `${150 - 50 - HALF_ARROW}px`,
    );
  });

  it('fades out when it closes after the pointer left while it was open', () => {
    const { rerender } = render(tree(false));
    const { tooltip, trigger } = getParts();
    const closedClass = tooltip.className;

    rerender(tree(true));
    fireEvent.mouseEnter(trigger);
    fireEvent.mouseLeave(trigger);

    expect(tooltip.className).not.toBe(closedClass);

    rerender(tree(false));

    expect(tooltip.className).toBe(closedClass);
  });
});
