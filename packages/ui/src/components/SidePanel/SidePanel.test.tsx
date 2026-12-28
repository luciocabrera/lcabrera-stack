// @vitest-environment jsdom

import type { SyntheticEvent } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { StrictMode } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';

import { SidePanel } from './SidePanel.component';

const dialogMocksRef: {
  current: {
    readonly closeMock: ReturnType<typeof vi.fn>;
    readonly restoreMockDialog: () => void;
    readonly showMock: ReturnType<typeof vi.fn>;
    readonly showModalMock: ReturnType<typeof vi.fn>;
  };
} = {
  current: {
    closeMock: vi.fn(),
    restoreMockDialog: () => {},
    showMock: vi.fn(),
    showModalMock: vi.fn(),
  },
};

afterEach(() => {
  cleanup();
  dialogMocksRef.current.restoreMockDialog();
});

beforeEach(() => {
  const setup = mockDialogElement();
  dialogMocksRef.current = {
    closeMock: setup.closeMock,
    restoreMockDialog: setup.restore,
    showMock: setup.showMock,
    showModalMock: setup.showModalMock,
  };
});

const readPanelTabOrder = () => {
  const panel = screen.getByTestId('side-panel');
  const buttons = [...panel.querySelectorAll('button')];

  return [buttons[0]?.textContent, buttons.at(-1)?.dataset.testid];
};

const renderResizablePanel = () => {
  const onWidthChange = vi.fn();
  const onWidthCommit = vi.fn();

  render(
    <SidePanel
      isOpen
      isPinned
      isResizable
      onWidthChange={onWidthChange}
      onWidthCommit={onWidthCommit}
      width={400}
    >
      <span>Pinned content</span>
    </SidePanel>,
  );

  return {
    handle: screen.getByTestId('side-panel-resize-handle'),
    onWidthChange,
    onWidthCommit,
  };
};

type RenderResetPanelArgs = {
  readonly hasReset?: boolean;
};

const renderResetPanel = ({ hasReset = true }: RenderResetPanelArgs = {}) => {
  const onWidthChange = vi.fn();
  const onWidthReset = vi.fn();

  render(
    <SidePanel
      isOpen
      isPinned
      isResizable
      onWidthChange={onWidthChange}
      onWidthReset={hasReset ? onWidthReset : undefined}
      width={640}
    >
      <span>Pinned content</span>
    </SidePanel>,
  );

  return {
    handle: screen.getByTestId('side-panel-resize-handle'),
    onWidthChange,
    onWidthReset,
  };
};

type RenderLightDismissPanelArgs = {
  readonly hasOption?: boolean;
  readonly onCancel?: (event: SyntheticEvent<HTMLDialogElement>) => void;
  readonly shouldShowOverlay?: boolean;
};

const renderLightDismissPanel = ({
  hasOption = true,
  onCancel,
  shouldShowOverlay = true,
}: RenderLightDismissPanelArgs = {}) => {
  const onClose = vi.fn();

  const view = render(
    <SidePanel
      isOpen
      onCancel={onCancel}
      onClose={onClose}
      shouldShowOverlay={shouldShowOverlay}
      {...(hasOption && { isLightDismiss: true })}
    >
      <span>Dialog content</span>
    </SidePanel>,
  );

  const panel = screen.getByTestId('side-panel');
  dialogMocksRef.current.closeMock.mockImplementation(() => {
    fireEvent(panel, new Event('close'));
  });
  vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(600, 0, 400, 800),
  );

  return { onClose, panel, unmount: view.unmount };
};

const preventDefault = (event: { readonly preventDefault: () => void }) => {
  event.preventDefault();
};

const pressEscape = (target: Element = document.body) => {
  fireEvent.keyDown(target, { key: 'Escape' });
  act(() => {
    vi.runAllTimers();
  });
};

type PressArgs = {
  readonly down: Element;
  readonly downX?: number;
  readonly up: Element;
  readonly upX?: number;
};

const press = ({ down, downX = 100, up, upX = 100 }: PressArgs) => {
  fireEvent.pointerDown(down, { clientX: downX, clientY: 400 });
  fireEvent.pointerUp(up, { clientX: upX, clientY: 400 });
};

const stopPropagation = (event: Event) => {
  event.stopPropagation();
};

const countEscapeOnBarePanel = ({
  hasOption = true,
}: RenderLightDismissPanelArgs = {}) => {
  const onCancel = vi.fn();
  const { onClose } = renderLightDismissPanel({
    hasOption,
    onCancel,
    shouldShowOverlay: false,
  });

  pressEscape();

  return {
    cancel: onCancel.mock.calls.length,
    onClose: onClose.mock.calls.length,
  };
};

const appendOpenable = (tagName: 'details' | 'dialog') => {
  const element = document.createElement(tagName);
  const control = document.createElement('button');
  element.append(control);
  document.body.append(element);

  return { control, element };
};

const flushObservers = async () => {
  await act(async () => {
    await Promise.resolve();
  });
};

const openDialogOver = async () => {
  const opened = appendOpenable('dialog');
  opened.element.toggleAttribute('open', true);
  await flushObservers();

  return opened;
};

type RenderSecondPanelArgs = {
  readonly onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void;
};

const renderSecondPanel = ({ onCancel }: RenderSecondPanelArgs) =>
  render(
    <SidePanel
      isLightDismiss
      isOpen
      onCancel={onCancel}
      position='left'
      shouldShowOverlay={false}
    >
      <span>Second</span>
    </SidePanel>,
  );

describe('SidePanel', () => {
  it('renders children content', () => {
    render(
      <SidePanel isOpen={false}>
        <span>Panel content</span>
      </SidePanel>,
    );
    expect(screen.getByText('Panel content').textContent).toBe('Panel content');
  });

  it('renders as aside element when isPinned is true', () => {
    render(
      <SidePanel isOpen isPinned>
        <span>Pinned content</span>
      </SidePanel>,
    );
    const panel = screen.getByTestId('side-panel');
    expect(panel.tagName).toBe('ASIDE');
    expect(panel.getAttribute('aria-label')).toBe('Settings panel');
  });

  it('renders as dialog element when not pinned', () => {
    render(
      <SidePanel isOpen={false}>
        <span>Dialog content</span>
      </SidePanel>,
    );
    const panel = screen.getByTestId('side-panel');
    expect(panel.tagName).toBe('DIALOG');
  });

  it('closes the native dialog, without onClose, when it is removed while open', () => {
    const onClose = vi.fn();
    const { unmount } = render(
      <SidePanel isOpen isPinned={false} onClose={onClose}>
        body
      </SidePanel>,
    );

    const dialog = screen.getByTestId('side-panel');
    dialogMocksRef.current.closeMock.mockImplementation(() => {
      dialog.dispatchEvent(new Event('close'));
    });

    unmount();

    expect(dialogMocksRef.current.closeMock).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('ends up open, without onClose, when StrictMode mounts it twice', () => {
    const onClose = vi.fn();
    const { closeMock } = dialogMocksRef.current;
    closeMock.mockImplementation(() => {
      const dialog = screen.getByTestId<HTMLDialogElement>('side-panel');
      dialog.open = false;
      dialog.dispatchEvent(new Event('close'));
    });

    render(
      <StrictMode>
        <SidePanel isOpen isPinned={false} onClose={onClose}>
          body
        </SidePanel>
      </StrictMode>,
    );

    expect(closeMock).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId<HTMLDialogElement>('side-panel').open).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('uses showModal when the overlay is enabled and show when it is disabled', () => {
    const { rerender } = render(
      <SidePanel isOpen onClose={() => void 0}>
        <span>Dialog content</span>
      </SidePanel>,
    );

    expect(dialogMocksRef.current.showModalMock).toHaveBeenCalledTimes(1);

    rerender(
      <SidePanel isOpen onClose={() => void 0} shouldShowOverlay={false}>
        <span>Dialog content</span>
      </SidePanel>,
    );

    expect(dialogMocksRef.current.showMock).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when the native dialog close event fires', () => {
    const onClose = vi.fn();

    render(
      <SidePanel isOpen onClose={onClose}>
        <span>Dialog content</span>
      </SidePanel>,
    );

    fireEvent(screen.getByTestId('side-panel'), new Event('close'));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('offers no resize handle unless the consumer asks for one', () => {
    render(
      <SidePanel isOpen onClose={() => void 0}>
        <span>Dialog content</span>
      </SidePanel>,
    );

    expect(screen.queryByTestId('side-panel-resize-handle')).toBeNull();
  });

  it('resizes from the drag, and commits once the gesture ends', () => {
    const { handle, onWidthChange, onWidthCommit } = renderResizablePanel();

    fireEvent.mouseDown(handle, { clientX: 1000 });
    fireEvent.mouseMove(document, { clientX: 900 });
    fireEvent.mouseUp(document);

    expect({
      committed: onWidthCommit.mock.calls.at(-1),
      resized: onWidthChange.mock.calls.at(-1),
    }).toStrictEqual({ committed: [500], resized: [500] });
  });

  it('commits nothing when the pointer never moved, so a click is not a resize', () => {
    const { handle, onWidthChange, onWidthCommit } = renderResizablePanel();

    fireEvent.mouseDown(handle, { clientX: 1000 });
    fireEvent.mouseUp(document);

    expect({
      committed: onWidthCommit.mock.calls.length,
      resized: onWidthChange.mock.calls.length,
    }).toStrictEqual({ committed: 0, resized: 0 });
  });

  it('resets the width on a double-click, so the panel returns to its size', () => {
    const { handle, onWidthChange, onWidthReset } = renderResetPanel();

    fireEvent.doubleClick(handle);

    expect({
      reset: onWidthReset.mock.calls.length,
      resized: onWidthChange.mock.calls.length,
    }).toStrictEqual({ reset: 1, resized: 0 });
  });

  it('leaves a double-click alone when the consumer offers no reset', () => {
    const { handle, onWidthChange } = renderResetPanel({ hasReset: false });

    const doubleClick = new MouseEvent('dblclick', {
      bubbles: true,
      cancelable: true,
    });
    fireEvent(handle, doubleClick);

    expect({
      prevented: doubleClick.defaultPrevented,
      resized: onWidthChange.mock.calls.length,
    }).toStrictEqual({ prevented: false, resized: 0 });
  });

  it('resets the width on Enter, so the reset is not pointer-only', () => {
    const { handle, onWidthChange, onWidthReset } = renderResetPanel();

    fireEvent.keyDown(handle, { key: 'Enter' });

    expect({
      reset: onWidthReset.mock.calls.length,
      resized: onWidthChange.mock.calls.length,
    }).toStrictEqual({ reset: 1, resized: 0 });
  });

  it('leaves Enter alone when the consumer offers no reset', () => {
    const { handle, onWidthChange } = renderResetPanel({ hasReset: false });

    const enter = new KeyboardEvent('keydown', {
      bubbles: true,
      cancelable: true,
      key: 'Enter',
    });
    fireEvent(handle, enter);

    expect({
      prevented: enter.defaultPrevented,
      resized: onWidthChange.mock.calls.length,
    }).toStrictEqual({ prevented: false, resized: 0 });
  });

  it('puts the splitter after the content, so opening the panel does not focus it', () => {
    render(
      <SidePanel isOpen isResizable onWidthChange={vi.fn()}>
        <button type='button'>First control</button>
      </SidePanel>,
    );
    const dialogOrder = readPanelTabOrder();

    cleanup();
    render(
      <SidePanel isOpen isPinned isResizable onWidthChange={vi.fn()}>
        <button type='button'>First control</button>
      </SidePanel>,
    );

    expect([dialogOrder, readPanelTabOrder()]).toStrictEqual([
      ['First control', 'side-panel-resize-handle'],
      ['First control', 'side-panel-resize-handle'],
    ]);
  });

  it('puts the splitter in the tab order without a tabIndex of its own', () => {
    render(
      <SidePanel
        isOpen
        isPinned
        isResizable
        onWidthChange={vi.fn()}
        width={400}
      >
        <span>Pinned content</span>
      </SidePanel>,
    );

    const handle = screen.getByTestId('side-panel-resize-handle');
    handle.focus();

    expect({
      focused: document.activeElement === handle,
      tabIndex: handle.getAttribute('tabindex') ?? undefined,
      tag: handle.tagName,
    }).toStrictEqual({ focused: true, tabIndex: undefined, tag: 'BUTTON' });
  });

  it('resizes from the keyboard, which a pointer gesture is not needed for', () => {
    const onWidthChange = vi.fn();

    render(
      <SidePanel
        isOpen
        isPinned
        isResizable
        onWidthChange={onWidthChange}
        width={400}
      >
        <span>Pinned content</span>
      </SidePanel>,
    );

    fireEvent.keyDown(screen.getByTestId('side-panel-resize-handle'), {
      key: 'ArrowLeft',
    });

    expect(onWidthChange).toHaveBeenCalledWith(416);
  });

  it('starts a gesture from the width the panel paints, not from its floor', async () => {
    const onWidthChange = vi.fn();

    render(
      <SidePanel isOpen isPinned isResizable onWidthChange={onWidthChange}>
        <span>Pinned content</span>
      </SidePanel>,
    );

    const handle = screen.getByTestId('side-panel-resize-handle');
    Object.defineProperty(handle.parentElement, 'offsetWidth', {
      configurable: true,
      value: 416,
    });

    await act(async () => {});

    expect(handle.getAttribute('aria-valuenow')).toBe('416');

    fireEvent.keyDown(handle, { key: 'ArrowLeft' });

    expect(onWidthChange).toHaveBeenCalledWith(432);
  });

  it('reports the width it paints, not a stored one the CSS has clamped', async () => {
    const onWidthChange = vi.fn();

    render(
      <SidePanel
        isOpen
        isPinned
        isResizable
        onWidthChange={onWidthChange}
        width={2000}
      >
        <span>Pinned content</span>
      </SidePanel>,
    );

    const handle = screen.getByTestId('side-panel-resize-handle');
    Object.defineProperty(handle.parentElement, 'offsetWidth', {
      configurable: true,
      value: 900,
    });

    await act(async () => {});

    expect(handle.getAttribute('aria-valuenow')).toBe('900');
  });

  it('names the splitter for the package, and lets a consumer say otherwise', () => {
    const { rerender } = render(
      <SidePanel isOpen isPinned isResizable onWidthChange={vi.fn()}>
        <span>Pinned content</span>
      </SidePanel>,
    );

    const named = screen.getByTestId('side-panel-resize-handle');
    const packageLabel = named.getAttribute('aria-label');

    rerender(
      <SidePanel
        isOpen
        isPinned
        isResizable
        onWidthChange={vi.fn()}
        resizeLabel='Resize table settings panel'
      >
        <span>Pinned content</span>
      </SidePanel>,
    );

    expect({
      consumer: screen
        .getByTestId('side-panel-resize-handle')
        .getAttribute('aria-label'),
      package: packageLabel,
    }).toStrictEqual({
      consumer: 'Resize table settings panel',
      package: 'Resize panel',
    });
  });

  it('announces a range the panel width sits inside, viewport or not', async () => {
    render(
      <SidePanel
        isOpen
        isPinned
        isResizable
        onWidthChange={vi.fn()}
        width={400}
      >
        <span>Pinned content</span>
      </SidePanel>,
    );

    const handle = screen.getByTestId('side-panel-resize-handle');
    const read = (name: string) => Number(handle.getAttribute(name));

    expect(read('aria-valuemax')).toBeGreaterThanOrEqual(read('aria-valuenow'));
    expect(read('aria-valuemin')).toBeLessThanOrEqual(read('aria-valuenow'));
  });

  it('renders a pinned panel into the provided portal container', () => {
    const portalNode = document.createElement('div');
    document.body.append(portalNode);

    render(
      <SidePanel isOpen isPinned portalContainer={{ current: portalNode }}>
        <span>Portaled content</span>
      </SidePanel>,
    );

    expect(portalNode.textContent).toContain('Portaled content');
  });

  describe('light dismiss', () => {
    it('closes on a press and release outside it, through the onClose Escape calls', () => {
      const { onClose } = renderLightDismissPanel();

      press({ down: document.body, up: document.body });

      expect({
        closed: dialogMocksRef.current.closeMock.mock.calls.length,
        onClose: onClose.mock.calls.length,
      }).toStrictEqual({ closed: 1, onClose: 1 });
    });

    it('closes on the backdrop, which hits the dialog outside its rectangle', () => {
      const { onClose, panel } = renderLightDismissPanel();

      press({ down: panel, downX: 700, up: panel, upX: 700 });
      const afterInsideRect = onClose.mock.calls.length;
      press({ down: panel, up: panel });

      expect([afterInsideRect, onClose.mock.calls.length]).toStrictEqual([
        0, 1,
      ]);
    });

    it('closes when the page stops the press from bubbling, as the browser does', () => {
      const { onClose } = renderLightDismissPanel();
      const pageControl = document.createElement('button');
      pageControl.addEventListener('pointerdown', stopPropagation);
      pageControl.addEventListener('pointerup', stopPropagation);
      document.body.append(pageControl);

      press({ down: pageControl, up: pageControl });
      pageControl.remove();

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('stays open for a drag that starts inside and ends outside', () => {
      const { onClose } = renderLightDismissPanel();

      press({ down: screen.getByText('Dialog content'), up: document.body });
      press({ down: document.body, up: screen.getByText('Dialog content') });

      expect(onClose).not.toHaveBeenCalled();
    });

    it('closes once per press, not again on a release with no press of its own', () => {
      const { onClose } = renderLightDismissPanel();

      press({ down: document.body, up: document.body });
      fireEvent.pointerUp(document.body, { clientX: 100, clientY: 400 });

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('ignores a release outside that no press outside came before', () => {
      const { onClose } = renderLightDismissPanel();

      fireEvent.pointerUp(document.body, { clientX: 100, clientY: 400 });

      expect(onClose).not.toHaveBeenCalled();
    });

    it('leaves a dialog the browser already closed alone', () => {
      const { onClose, panel } = renderLightDismissPanel();
      Object.defineProperty(panel, 'open', {
        configurable: true,
        value: false,
      });

      press({ down: document.body, up: document.body });

      expect(onClose).not.toHaveBeenCalled();
    });

    it('stops listening once the panel is closed', () => {
      const onClose = vi.fn();
      const { rerender } = render(
        <SidePanel isLightDismiss isOpen onClose={onClose}>
          <span>Dialog content</span>
        </SidePanel>,
      );
      dialogMocksRef.current.closeMock.mockImplementation(() => {});

      rerender(
        <SidePanel isLightDismiss isOpen={false} onClose={onClose}>
          <span>Dialog content</span>
        </SidePanel>,
      );
      const closedByProp = dialogMocksRef.current.closeMock.mock.calls.length;
      press({ down: document.body, up: document.body });

      expect(dialogMocksRef.current.closeMock).toHaveBeenCalledTimes(
        closedByProp,
      );
    });

    it('does nothing on an outside click without the option, as before', () => {
      const { onClose, panel } = renderLightDismissPanel({ hasOption: false });

      press({ down: document.body, up: document.body });

      expect({
        closedBy: panel.getAttribute('closedby'),
        onClose: onClose.mock.calls.length,
      }).toStrictEqual({ closedBy: null, onClose: 0 });
    });

    it('fires a cancelable cancel before it closes, as the browser does', () => {
      const events: string[] = [];
      const { onClose } = renderLightDismissPanel({
        onCancel: (event) => {
          events.push(`cancel:${String(event.cancelable)}`);
        },
      });
      onClose.mockImplementation(() => {
        events.push('close');
      });

      press({ down: document.body, up: document.body });

      expect(events).toStrictEqual(['cancel:true', 'close']);
    });

    it('stays open on an outside press when onCancel prevents the cancel', () => {
      const { onClose, panel } = renderLightDismissPanel({
        onCancel: preventDefault,
      });

      press({ down: document.body, up: document.body });

      expect({
        closed: dialogMocksRef.current.closeMock.mock.calls.length,
        onClose: onClose.mock.calls.length,
        open: panel.hasAttribute('open'),
      }).toStrictEqual({ closed: 0, onClose: 0, open: true });
    });

    describe('on Escape', () => {
      beforeEach(() => {
        vi.useFakeTimers();
      });

      afterEach(() => {
        vi.useRealTimers();
      });

      it('closes a panel without an overlay, cancel first, as closedby="any" does', () => {
        expect(countEscapeOnBarePanel()).toStrictEqual({
          cancel: 1,
          onClose: 1,
        });
      });

      it('stays open when onCancel prevents the cancel', () => {
        const { onClose } = renderLightDismissPanel({
          onCancel: preventDefault,
          shouldShowOverlay: false,
        });

        pressEscape();

        expect({
          closed: dialogMocksRef.current.closeMock.mock.calls.length,
          onClose: onClose.mock.calls.length,
        }).toStrictEqual({ closed: 0, onClose: 0 });
      });

      it('stays open when a handler later in the dispatch prevents the keydown', () => {
        const onCancel = vi.fn();
        const { onClose } = renderLightDismissPanel({
          onCancel,
          shouldShowOverlay: false,
        });
        document.body.addEventListener('keydown', preventDefault);

        pressEscape();
        document.body.removeEventListener('keydown', preventDefault);

        expect({
          cancel: onCancel.mock.calls.length,
          onClose: onClose.mock.calls.length,
        }).toStrictEqual({ cancel: 0, onClose: 0 });
      });

      it('closes when a handler stops the keydown without preventing it', () => {
        const { onClose } = renderLightDismissPanel({
          shouldShowOverlay: false,
        });
        const pageControl = document.createElement('button');
        pageControl.addEventListener('keydown', stopPropagation);
        document.body.append(pageControl);

        pressEscape(pageControl);
        pageControl.remove();

        expect(onClose).toHaveBeenCalledTimes(1);
      });

      it('decides once for Escapes that arrive before the first one settles', () => {
        const onCancel = vi.fn();
        renderLightDismissPanel({ onCancel, shouldShowOverlay: false });

        fireEvent.keyDown(document.body, { key: 'Escape' });
        pressEscape();

        expect(onCancel).toHaveBeenCalledTimes(1);
      });

      it('ignores any key but Escape', () => {
        const onCancel = vi.fn();
        renderLightDismissPanel({ onCancel, shouldShowOverlay: false });

        fireEvent.keyDown(document.body, { key: 'Enter' });
        act(() => {
          vi.runAllTimers();
        });

        expect(onCancel).not.toHaveBeenCalled();
      });

      it('leaves Escape on a panel with an overlay to the browser', () => {
        const onCancel = vi.fn();
        renderLightDismissPanel({ onCancel });

        pressEscape();

        expect({
          cancel: onCancel.mock.calls.length,
          closed: dialogMocksRef.current.closeMock.mock.calls.length,
        }).toStrictEqual({ cancel: 0, closed: 0 });
      });

      it('leaves a panel the browser already closed alone', () => {
        const onCancel = vi.fn();
        const { panel } = renderLightDismissPanel({
          onCancel,
          shouldShowOverlay: false,
        });
        Object.defineProperty(panel, 'open', {
          configurable: true,
          value: false,
        });

        pressEscape();

        expect(onCancel).not.toHaveBeenCalled();
      });

      it('fires nothing on a panel unmounted before the keydown settled', () => {
        const onCancel = vi.fn();
        const { panel, unmount } = renderLightDismissPanel({
          shouldShowOverlay: false,
        });
        panel.addEventListener('cancel', onCancel);

        fireEvent.keyDown(document.body, { key: 'Escape' });
        unmount();
        vi.runAllTimers();

        expect(onCancel).not.toHaveBeenCalled();
      });

      it('does nothing on a panel without the option, as before', () => {
        expect(countEscapeOnBarePanel({ hasOption: false })).toStrictEqual({
          cancel: 0,
          onClose: 0,
        });
      });
    });

    describe('under a dialog opened after it', () => {
      beforeEach(() => {
        vi.useFakeTimers();
      });

      afterEach(() => {
        vi.useRealTimers();
        for (const element of document.querySelectorAll('body > dialog')) {
          element.remove();
        }
      });

      it('leaves Escape to the dialog on top', async () => {
        const onCancel = vi.fn();
        renderLightDismissPanel({ onCancel, shouldShowOverlay: false });
        const { control } = await openDialogOver();

        pressEscape(control);

        expect(onCancel).not.toHaveBeenCalled();
      });

      it('stays open on a press inside the dialog on top', async () => {
        const onCancel = vi.fn();
        const { onClose } = renderLightDismissPanel({ onCancel });
        const { control } = await openDialogOver();

        press({ down: control, up: control });

        expect({
          cancel: onCancel.mock.calls.length,
          onClose: onClose.mock.calls.length,
        }).toStrictEqual({ cancel: 0, onClose: 0 });
      });

      it('takes Escape again once every dialog on top has closed', async () => {
        const onCancel = vi.fn();
        renderLightDismissPanel({ onCancel, shouldShowOverlay: false });
        const first = await openDialogOver();
        const second = await openDialogOver();

        first.element.toggleAttribute('open', false);
        await flushObservers();
        pressEscape();
        const whileOneIsOpen = onCancel.mock.calls.length;
        second.element.toggleAttribute('open', false);
        await flushObservers();
        pressEscape();

        expect([whileOneIsOpen, onCancel.mock.calls.length]).toStrictEqual([
          0, 1,
        ]);
      });

      it('is not held open by a dialog removed while it was open', async () => {
        const onCancel = vi.fn(preventDefault);
        renderLightDismissPanel({ onCancel, shouldShowOverlay: false });
        const { element } = await openDialogOver();

        element.remove();
        pressEscape();
        press({ down: document.body, up: document.body });

        expect({
          cancel: onCancel.mock.calls.length,
          stillOpen: element.open,
        }).toStrictEqual({ cancel: 2, stillOpen: true });
      });

      it('is not held open by a dialog that was open before it', () => {
        const below = appendOpenable('dialog');
        below.element.toggleAttribute('open', true);
        const { onClose } = renderLightDismissPanel();

        press({ down: document.body, up: document.body });

        expect(onClose).toHaveBeenCalledTimes(1);
      });

      it('is not held open by its own open attribute changing', async () => {
        const { onClose, panel } = renderLightDismissPanel();
        panel.toggleAttribute('open', false);
        panel.toggleAttribute('open', true);
        await flushObservers();

        press({ down: document.body, up: document.body });

        expect(onClose).toHaveBeenCalledTimes(1);
      });

      it('is not held open by a details element that opens', async () => {
        const { onClose } = renderLightDismissPanel();
        const details = appendOpenable('details');
        details.element.toggleAttribute('open', true);
        await flushObservers();

        press({ down: document.body, up: document.body });
        details.element.remove();

        expect(onClose).toHaveBeenCalledTimes(1);
      });

      it('lets only the panel opened last take a press or Escape', async () => {
        const onFirstCancel = vi.fn(preventDefault);
        const onSecondCancel = vi.fn(preventDefault);
        renderLightDismissPanel({
          onCancel: onFirstCancel,
          shouldShowOverlay: false,
        });
        renderSecondPanel({ onCancel: onSecondCancel });
        await flushObservers();

        press({ down: document.body, up: document.body });
        pressEscape();

        expect({
          first: onFirstCancel.mock.calls.length,
          second: onSecondCancel.mock.calls.length,
        }).toStrictEqual({ first: 0, second: 2 });
      });

      it('stops watching other dialogs once it closes', () => {
        const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');
        const { rerender } = render(
          <SidePanel isLightDismiss isOpen>
            <span>Dialog content</span>
          </SidePanel>,
        );
        const beforeClosing = disconnect.mock.calls.length;

        rerender(
          <SidePanel isLightDismiss isOpen={false}>
            <span>Dialog content</span>
          </SidePanel>,
        );

        expect(disconnect.mock.calls.length).toBeGreaterThan(beforeClosing);
      });
    });

    describe('in a browser with closedby', () => {
      beforeEach(() => {
        vi.useFakeTimers();
        Object.defineProperty(HTMLDialogElement.prototype, 'closedBy', {
          configurable: true,
          value: '',
        });
      });

      afterEach(() => {
        Reflect.deleteProperty(HTMLDialogElement.prototype, 'closedBy');
        vi.useRealTimers();
      });

      it('sets closedby and leaves the dismiss to the browser', () => {
        const { onClose, panel } = renderLightDismissPanel();

        press({ down: document.body, up: document.body });

        expect({
          closedBy: panel.getAttribute('closedby'),
          onClose: onClose.mock.calls.length,
        }).toStrictEqual({ closedBy: 'any', onClose: 0 });
      });

      it('leaves Escape on a panel without an overlay to the browser', () => {
        expect(countEscapeOnBarePanel()).toStrictEqual({
          cancel: 0,
          onClose: 0,
        });
      });
    });

    it('takes no light dismiss on a pinned panel', () => {
      render(
        <SidePanel isLightDismiss isOpen isPinned>
          <span>Pinned content</span>
        </SidePanel>,
      );

      expect(
        screen.getByTestId('side-panel').getAttribute('closedby'),
      ).toBeNull();
    });
  });
});
