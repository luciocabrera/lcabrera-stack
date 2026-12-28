// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createRef } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { surfaceStyles } from '#ui/design-system/tokens/surfaces.stylex';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import { Modal } from './Modal.component';

const dialogMocksRef: {
  current: {
    readonly closeMock: ReturnType<typeof vi.fn>;
    readonly restoreMockDialog: () => void;
    readonly showModalMock: ReturnType<typeof vi.fn>;
  };
} = {
  current: {
    closeMock: vi.fn(),
    restoreMockDialog: () => {},
    showModalMock: vi.fn(),
  },
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  dialogMocksRef.current.restoreMockDialog();
});

beforeEach(() => {
  const setup = mockDialogElement(false);
  dialogMocksRef.current = {
    closeMock: setup.closeMock,
    restoreMockDialog: setup.restore,
    showModalMock: setup.showModalMock,
  };
});

describe('Modal', () => {
  it('renders children content', () => {
    render(
      <Modal isOpen={false} onClose={() => void 0}>
        <span>Modal body content</span>
      </Modal>,
    );
    expect(screen.getByText('Modal body content').textContent).toBe(
      'Modal body content',
    );
  });

  it('renders title and close button when title is provided', () => {
    render(
      <Modal isOpen onClose={() => void 0} title='Confirm Action'>
        <span>content</span>
      </Modal>,
    );
    expect(
      screen.getByRole('heading', { hidden: true, name: 'Confirm Action' })
        .tagName,
    ).toBe('H2');
    expect(
      screen.getByRole('button', { hidden: true, name: 'Close' }),
    ).not.toBeNull();
  });

  it('renders footer content when footer prop is provided', () => {
    render(
      <Modal
        footer={<button type='button'>Submit</button>}
        isOpen
        onClose={() => void 0}
      >
        <span>body</span>
      </Modal>,
    );
    expect(
      screen.getByRole('button', { hidden: true, name: 'Submit' }),
    ).not.toBeNull();
  });

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose} title='Test'>
        <span>body</span>
      </Modal>,
    );
    fireEvent.click(
      screen.getByRole('button', { hidden: true, name: 'Close' }),
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not render title or close button when title is omitted', () => {
    render(
      <Modal isOpen={false} onClose={() => void 0}>
        <span>content</span>
      </Modal>,
    );
    expect(screen.queryByRole('heading', { hidden: true })).toBeNull();
    expect(
      screen.queryByRole('button', { hidden: true, name: 'Close' }),
    ).toBeNull();
  });

  it('opens and closes the native dialog when isOpen changes', () => {
    const { rerender } = render(
      <Modal isOpen onClose={() => void 0}>
        <span>content</span>
      </Modal>,
    );

    expect(dialogMocksRef.current.showModalMock).toHaveBeenCalledTimes(1);

    rerender(
      <Modal isOpen={false} onClose={() => void 0}>
        <span>content</span>
      </Modal>,
    );

    expect(dialogMocksRef.current.closeMock).toHaveBeenCalledTimes(1);
  });

  it('closes the native dialog, without onClose, when it is removed while open', () => {
    const onClose = vi.fn();
    const { unmount } = render(
      <Modal isOpen onClose={onClose}>
        body
      </Modal>,
    );

    unmount();

    expect(dialogMocksRef.current.closeMock).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('applies the shared glass surface recipe to the dialog', () => {
    render(
      <Modal isOpen onClose={() => void 0}>
        <span>content</span>
      </Modal>,
    );

    const dialog = screen
      .getByText('content')
      .closest('dialog') as HTMLDialogElement;
    const glassClassName = stylex.props(surfaceStyles.glass).className ?? '';

    expect(glassClassName.length).toBeGreaterThan(0);
    const hasAllGlassClasses = glassClassName
      .split(' ')
      .every((cls) => dialog.className.includes(cls));
    expect(hasAllGlassClasses).toBe(true);
  });

  it('ignores a close event that arrives after the dialog opened again', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose}>
        content
      </Modal>,
    );
    fireEvent(screen.getByRole('dialog', { hidden: true }), new Event('close'));

    expect(onClose).not.toHaveBeenCalled();
  });

  it('is named by its title', () => {
    render(
      <Modal isOpen onClose={() => void 0} title='Delete photo'>
        <span>content</span>
      </Modal>,
    );

    expect(
      screen.getByRole('dialog', { hidden: true, name: 'Delete photo' }),
    ).not.toBeNull();
  });

  it('is named by aria-label when it has no title', () => {
    render(
      <Modal aria-label='Preview' isOpen onClose={() => void 0}>
        <span>content</span>
      </Modal>,
    );

    expect(
      screen.getByRole('dialog', { hidden: true, name: 'Preview' }),
    ).not.toBeNull();
  });

  it('hands Escape to onClose and stays open while isOpen is true', () => {
    const onClose = vi.fn();
    render(
      <Modal isOpen onClose={onClose}>
        <input aria-label='Photo' type='file' />
      </Modal>,
    );
    const dialog = screen.getByRole('dialog', { hidden: true });

    expect(fireEvent(dialog, new Event('cancel', { cancelable: true }))).toBe(
      false,
    );
    expect(onClose).toHaveBeenCalledOnce();

    const pickerCancel = new Event('cancel', {
      bubbles: true,
      cancelable: true,
    });

    expect(fireEvent(screen.getByLabelText('Photo'), pickerCancel)).toBe(true);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('hands Escape to the onClose of the last render only', () => {
    const firstOnClose = vi.fn();
    const lastOnClose = vi.fn();
    const { rerender } = render(
      <Modal isOpen onClose={firstOnClose}>
        content
      </Modal>,
    );
    rerender(
      <Modal isOpen onClose={lastOnClose}>
        content
      </Modal>,
    );
    fireEvent(
      screen.getByRole('dialog', { hidden: true }),
      new Event('cancel', { cancelable: true }),
    );

    expect(firstOnClose).not.toHaveBeenCalled();
    expect(lastOnClose).toHaveBeenCalledOnce();
  });

  it('listens to the dialog no longer once it has unmounted', () => {
    const onClose = vi.fn();
    const { unmount } = render(
      <Modal isOpen onClose={onClose}>
        content
      </Modal>,
    );
    const dialog = screen.getByRole('dialog', { hidden: true });
    unmount();
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    fireEvent(dialog, new Event('close'));

    expect(onClose).not.toHaveBeenCalled();
  });

  it.each(['cancel', 'close'])(
    'leaves a %s of a dialog inside it to that dialog',
    (name) => {
      const onClose = vi.fn();
      const onInnerClose = vi.fn();
      render(
        <Modal isOpen onClose={onClose} title='Outer'>
          <Modal isOpen onClose={onInnerClose} title='Inner'>
            content
          </Modal>
        </Modal>,
      );
      const inner = screen.getByRole<HTMLDialogElement>('dialog', {
        hidden: true,
        name: 'Inner',
      });
      stubPopoverAndDialog();
      for (const dialog of document.querySelectorAll('dialog'))
        dialog.open = false;
      fireEvent(inner, new Event(name, { cancelable: true }));

      expect(onInnerClose).toHaveBeenCalledOnce();
      expect(onClose).not.toHaveBeenCalled();
    },
  );

  it('opens again when the browser closed it while isOpen is true', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Modal isOpen onClose={onClose}>
        content
      </Modal>,
    );
    const dialog = screen.getByRole<HTMLDialogElement>('dialog', {
      hidden: true,
    });
    dialog.close();
    fireEvent(dialog, new Event('close'));

    expect(dialog.open).toBe(true);
    expect(onClose).toHaveBeenCalledOnce();

    rerender(
      <Modal isOpen={false} onClose={onClose}>
        content
      </Modal>,
    );
    fireEvent(dialog, new Event('close'));

    expect(dialog.open).toBe(false);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('focuses initialFocusRef when it opens', () => {
    const initialFocusRef = createRef<HTMLButtonElement>();

    render(
      <Modal
        footer={
          <button ref={initialFocusRef} type='button'>
            Cancel
          </button>
        }
        initialFocusRef={initialFocusRef}
        isOpen
        onClose={() => void 0}
        title='Delete photo'
      >
        <span>content</span>
      </Modal>,
    );

    expect(document.activeElement).toBe(initialFocusRef.current);
  });

  it('names a titled dialog only through its title, and an untitled one only through aria-label', () => {
    const { rerender } = render(
      <Modal
        aria-label='Preview'
        isOpen
        onClose={() => void 0}
        title='Delete photo'
      >
        <span>content</span>
      </Modal>,
    );
    const dialog = screen.getByRole('dialog', { hidden: true });

    expect(dialog.hasAttribute('aria-label')).toBe(false);

    rerender(
      <Modal aria-label='Preview' isOpen onClose={() => void 0}>
        <span>content</span>
      </Modal>,
    );

    expect(dialog.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('does not reopen a dialog that is already open when it re-renders', () => {
    dialogMocksRef.current.restoreMockDialog();
    const setup = mockDialogElement();
    dialogMocksRef.current = {
      closeMock: setup.closeMock,
      restoreMockDialog: setup.restore,
      showModalMock: setup.showModalMock,
    };
    const { rerender } = render(
      <Modal initialFocusRef={createRef()} isOpen onClose={() => void 0}>
        <span>content</span>
      </Modal>,
    );

    rerender(
      <Modal initialFocusRef={createRef()} isOpen onClose={() => void 0}>
        <span>content</span>
      </Modal>,
    );

    expect(setup.showModalMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    { expected: 'Delete photo', props: { title: 'Delete photo' } },
    { expected: 'Preview', props: { 'aria-label': 'Preview' } },
  ])(
    'lets the keyboard reach a body that overflows, named $expected',
    async ({ expected, props }) => {
      stubResizeObserver();
      vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(100);
      vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(400);

      render(
        <Modal {...props} isOpen onClose={() => void 0}>
          long text
        </Modal>,
      );

      const body = await screen.findByRole('group', {
        hidden: true,
        name: expected,
      });

      expect(body.textContent).toBe('long text');
      expect(body.tabIndex).toBe(0);
    },
  );

  it('adds no tab stop for a body that fits', async () => {
    const observer = stubResizeObserver();

    render(
      <Modal isOpen onClose={() => void 0} title='Delete photo'>
        short text
      </Modal>,
    );

    await waitFor(() => expect(observer.callbacks).not.toHaveLength(0));

    expect(screen.queryByRole('group', { hidden: true })).toBeNull();
    expect(screen.getByText('short text').hasAttribute('tabindex')).toBe(false);
  });
});
