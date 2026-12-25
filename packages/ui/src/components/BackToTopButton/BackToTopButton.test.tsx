// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { BackToTopButton } from '#ui/components/BackToTopButton';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import { styles } from './BackToTopButton.stylex';

type EndOfPageRow = readonly [
  documentHeight: number,
  viewportHeight: number,
  scrollTop: number,
  isShown: boolean,
];

type ReadStateArgs = {
  readonly element: HTMLElement;
  readonly pseudo?: string;
};

type ScrollMetrics = {
  readonly documentHeight: number;
  readonly scrollTop: number;
  readonly viewportHeight: number;
};

const LABEL = 'Back to top';

const overrides = stylex.create({
  quiet: {
    backgroundColor: 'rgb(1, 2, 3)',
    opacity: 0.5,
  },
});

const STYLEX_PATH = 'components/BackToTopButton/BackToTopButton.stylex.ts';

const SOURCES = import.meta.glob<string>(
  '/src/components/BackToTopButton/BackToTopButton.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules([
  { path: STYLEX_PATH, source: SOURCES[`/src/${STYLEX_PATH}`] ?? '' },
]);

const readState = ({ element, pseudo }: ReadStateArgs) =>
  Object.fromEntries(
    ['opacity', 'translate', 'visibility'].map((property) => [
      property,
      readStylexDeclaration({
        className: element.getAttribute('class') ?? undefined,
        property,
        pseudo,
        rules,
      }),
    ]),
  );

const pendingFrames = new Map<number, FrameRequestCallback>();

const requestFrame = vi.fn((callback: FrameRequestCallback) => {
  const id = pendingFrames.size + 1;

  pendingFrames.set(id, callback);

  return id;
});

const cancelFrame = vi.fn((id: number) => {
  pendingFrames.delete(id);
});

const flushFrames = () => {
  act(() => {
    const callbacks = pendingFrames.values().toArray();

    pendingFrames.clear();

    for (const callback of callbacks) callback(0);
  });
};

const setScrollMetrics = ({
  documentHeight,
  scrollTop,
  viewportHeight,
}: ScrollMetrics) => {
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    value: documentHeight,
  });
  vi.stubGlobal('innerHeight', viewportHeight);
  vi.stubGlobal('scrollY', scrollTop);
};

const scrollTo = (metrics: ScrollMetrics) => {
  setScrollMetrics(metrics);
  fireEvent.scroll(globalThis.window);
  flushFrames();
};

const stubReducedMotion = (isReduced: boolean) => {
  const matchMedia = vi.fn((query: string) => ({
    matches: isReduced,
    media: query,
  }));

  vi.stubGlobal('matchMedia', matchMedia);

  return matchMedia;
};

const isShown = () =>
  hasStylexStyle({
    element: screen.getByRole('button', { name: LABEL }),
    style: styles.shown,
  });

beforeEach(() => {
  pendingFrames.clear();
  vi.stubGlobal('requestAnimationFrame', requestFrame);
  vi.stubGlobal('cancelAnimationFrame', cancelFrame);
  setScrollMetrics({ documentHeight: 800, scrollTop: 0, viewportHeight: 800 });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  Reflect.deleteProperty(document.documentElement, 'scrollHeight');
});

describe('BackToTopButton on the server', () => {
  it('renders a labelled button in the hidden state, which no visibility-hidden element can take focus in', () => {
    const container = renderServerMarkup(<BackToTopButton label={LABEL} />);
    const button = container.querySelector('button');

    expect([
      button?.getAttribute('aria-label'),
      button?.getAttribute('type'),
    ]).toStrictEqual([LABEL, 'button']);
    expect(button && readState({ element: button })).toStrictEqual({
      opacity: '0',
      translate: '0 12px',
      visibility: 'hidden',
    });
    expect(
      button !== null &&
        hasStylexStyle({ element: button, style: styles.shown }),
    ).toBe(false);

    container.remove();
  });

  it('hydrates over its server markup without a mismatch, even scrolled into the last viewport', async () => {
    const tree = <BackToTopButton label={LABEL} />;
    const container = renderServerMarkup(tree);

    setScrollMetrics({
      documentHeight: 3000,
      scrollTop: 2200,
      viewportHeight: 800,
    });

    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(
      hasStylexStyle({
        element: screen.getByRole('button', { name: LABEL }),
        style: styles.shown,
      }),
    ).toBe(true);

    unmount();
  });
});

describe('BackToTopButton visibility', () => {
  it.for<EndOfPageRow>([
    [1266, 700, 566, true],
    [1298, 900, 398, true],
    [1200, 800, 400, true],
    [1100, 900, 200, false],
    [800, 800, 0, false],
  ])(
    'at the end of a %ipx document in a %ipx viewport, scrolled %ipx, is shown: %s',
    ([documentHeight, viewportHeight, scrollTop, expected]) => {
      render(<BackToTopButton label={LABEL} />);

      scrollTo({ documentHeight, scrollTop, viewportHeight });

      expect(isShown()).toBe(expected);
    },
  );

  it('shows in the last viewport of a longer page and hides again above it', () => {
    render(<BackToTopButton label={LABEL} />);

    const states = [1200, 1201, 2000, 1200].map((scrollTop) => {
      scrollTo({ documentHeight: 2800, scrollTop, viewportHeight: 800 });

      return isShown();
    });

    expect(states).toStrictEqual([false, true, true, false]);
  });

  it('shows from halfway down a page between two and three viewports long', () => {
    render(<BackToTopButton label={LABEL} />);

    const states = [172, 535, 536, 1071].map((scrollTop) => {
      scrollTo({ documentHeight: 1971, scrollTop, viewportHeight: 900 });

      return isShown();
    });

    expect(states).toStrictEqual([false, false, true, true]);
  });

  it('stays hidden while the document shrinks under a scroll near the top, and shows at its end', () => {
    render(<BackToTopButton label={LABEL} />);

    const states = [
      { documentHeight: 1738, scrollTop: 0 },
      { documentHeight: 1720, scrollTop: 40 },
      { documentHeight: 1700, scrollTop: 80 },
      { documentHeight: 1664, scrollTop: 120 },
      { documentHeight: 1664, scrollTop: 410 },
      { documentHeight: 1664, scrollTop: 820 },
    ].map((metrics) => {
      scrollTo({ ...metrics, viewportHeight: 844 });

      return isShown();
    });

    expect(states).toStrictEqual([false, false, false, false, false, true]);
  });

  it('follows a resize that brings the end of the page into view', () => {
    render(<BackToTopButton label={LABEL} />);

    setScrollMetrics({
      documentHeight: 2800,
      scrollTop: 1100,
      viewportHeight: 800,
    });
    fireEvent.scroll(globalThis.window);
    flushFrames();

    const before = isShown();

    setScrollMetrics({
      documentHeight: 2800,
      scrollTop: 1100,
      viewportHeight: 1000,
    });
    fireEvent(globalThis.window, new Event('resize'));
    flushFrames();

    expect([before, isShown()]).toStrictEqual([false, true]);
  });

  it('keeps the shown look while the button has focus, wherever the page is', () => {
    render(<BackToTopButton label={LABEL} />);

    scrollTo({ documentHeight: 2800, scrollTop: 0, viewportHeight: 800 });

    const button = screen.getByRole('button', { name: LABEL });

    expect([
      isShown(),
      readState({ element: button }),
      readState({ element: button, pseudo: ':focus' }),
    ]).toStrictEqual([
      false,
      { opacity: '0', translate: '0 12px', visibility: 'hidden' },
      { opacity: '1', translate: '0 0', visibility: 'visible' },
    ]);
  });

  it('gives the shown state the same look focus gives', () => {
    render(<BackToTopButton label={LABEL} />);

    scrollTo({ documentHeight: 2800, scrollTop: 2000, viewportHeight: 800 });

    expect(
      readState({ element: screen.getByRole('button', { name: LABEL }) }),
    ).toStrictEqual({ opacity: '1', translate: '0 0', visibility: 'visible' });
  });
});

describe('BackToTopButton customStylex', () => {
  it('applies customStylex last, over the fill and the shown state', () => {
    render(<BackToTopButton customStylex={overrides.quiet} label={LABEL} />);

    scrollTo({ documentHeight: 2800, scrollTop: 2000, viewportHeight: 800 });

    const button = screen.getByRole('button', { name: LABEL });

    expect([
      hasStylexStyle({ element: button, style: overrides.quiet }),
      readStylexDeclaration({
        className: button.getAttribute('class') ?? undefined,
        property: 'background-color',
        rules,
      }),
      readState({ element: button }),
    ]).toStrictEqual([
      true,
      undefined,
      { opacity: undefined, translate: '0 0', visibility: 'visible' },
    ]);
  });
});

describe('BackToTopButton listeners', () => {
  it('listens to scroll and resize passively, and stops on unmount', () => {
    const addListener = vi.spyOn(globalThis.window, 'addEventListener');
    const { unmount } = render(<BackToTopButton label={LABEL} />);
    const listened = addListener.mock.calls
      .filter(([type]) => ['resize', 'scroll'].includes(type))
      .map(([type, , options]) => ({
        options: typeof options === 'object' ? options : undefined,
        type,
      }));
    const signals = listened.map(({ options }) => options?.signal);

    expect(
      listened.map(({ options, type }) => [type, options?.passive]),
    ).toStrictEqual([
      ['scroll', true],
      ['resize', true],
    ]);
    expect(signals.map((signal) => signal?.aborted)).toStrictEqual([
      false,
      false,
    ]);

    unmount();

    expect(signals.map((signal) => signal?.aborted)).toStrictEqual([
      true,
      true,
    ]);
  });

  it('reads the position once per frame, however many events arrive in it', () => {
    render(<BackToTopButton label={LABEL} />);

    const callsBefore = requestFrame.mock.calls.length;

    setScrollMetrics({
      documentHeight: 2800,
      scrollTop: 2000,
      viewportHeight: 800,
    });
    fireEvent.scroll(globalThis.window);
    fireEvent.scroll(globalThis.window);
    fireEvent(globalThis.window, new Event('resize'));

    const shownBeforeTheFrame = isShown();

    flushFrames();
    fireEvent.scroll(globalThis.window);

    expect([
      requestFrame.mock.calls.length - callsBefore,
      shownBeforeTheFrame,
      isShown(),
    ]).toStrictEqual([2, false, true]);
  });

  it('cancels a frame still pending when it unmounts', () => {
    const { unmount } = render(<BackToTopButton label={LABEL} />);

    fireEvent.scroll(globalThis.window);

    const [pending] = pendingFrames.keys();

    unmount();

    expect([cancelFrame.mock.calls, pendingFrames.size]).toStrictEqual([
      [[pending]],
      0,
    ]);
  });

  it('cancels nothing when no frame is pending', () => {
    const { unmount } = render(<BackToTopButton label={LABEL} />);

    unmount();

    expect(cancelFrame).not.toHaveBeenCalled();
  });
});

describe('BackToTopButton click', () => {
  it.each([
    { behavior: 'smooth', prefersReducedMotion: false },
    { behavior: 'instant', prefersReducedMotion: true },
  ])(
    'scrolls the document to the top with $behavior behaviour when reduced motion is $prefersReducedMotion',
    ({ behavior, prefersReducedMotion }) => {
      const matchMedia = stubReducedMotion(prefersReducedMotion);
      const scrollWindow = vi.fn();

      vi.stubGlobal('scrollTo', scrollWindow);
      render(<BackToTopButton label={LABEL} />);

      fireEvent.click(screen.getByRole('button', { name: LABEL }));

      expect([matchMedia.mock.calls, scrollWindow.mock.calls]).toStrictEqual([
        [['(prefers-reduced-motion: reduce)']],
        [[{ behavior, top: 0 }]],
      ]);
    },
  );

  it('moves focus to the focus target without a second scroll', () => {
    stubReducedMotion(false);
    vi.stubGlobal('scrollTo', vi.fn());
    render(
      <>
        <a href='/' id='site-title'>
          Site
        </a>
        <BackToTopButton focusTargetId='site-title' label={LABEL} />
      </>,
    );

    const target = screen.getByRole('link', { name: 'Site' });
    const focus = vi.spyOn(target, 'focus');

    fireEvent.click(screen.getByRole('button', { name: LABEL }));

    expect([focus.mock.calls, document.activeElement]).toStrictEqual([
      [[{ preventScroll: true }]],
      target,
    ]);
  });

  it('leaves focus where it is without a focus target, or when the id names nothing', () => {
    stubReducedMotion(false);
    vi.stubGlobal('scrollTo', vi.fn());
    render(
      <>
        <BackToTopButton label={LABEL} />
        <BackToTopButton focusTargetId='missing' label='Second' />
      </>,
    );

    const first = screen.getByRole('button', { name: LABEL });
    const second = screen.getByRole('button', { name: 'Second' });

    first.focus();
    fireEvent.click(first);

    const afterFirst = document.activeElement;

    second.focus();
    fireEvent.click(second);

    expect([afterFirst, document.activeElement]).toStrictEqual([first, second]);
  });
});
