// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { FieldNode } from './Form.types';

import { Form } from './Form.component';
import { styles as formBodyStyles } from './FormBody/FormBody.stylex';

type Layout = {
  readonly fieldBottom: number;
  readonly footerTop: number;
};

type Values = { readonly name: string };

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

const FOOTER_TOP = 800;

const scrollIntoView = vi.fn();
const frames: FrameRequestCallback[] = [];

const FormPage = () => (
  <Form<Values> cancelTo='/' fields={FIELDS} mode='create' />
);

const FLOATING_FIELDS: readonly FieldNode<Values>[] = [
  ...FIELDS,
  {
    accessor: 'name',
    label: 'Popover list',
    renderField: () => (
      <div popover='manual'>
        <input aria-label='Popover search' />
      </div>
    ),
    type: 'custom',
  },
  {
    accessor: 'name',
    label: 'Dialog list',
    renderField: () => (
      <dialog open>
        <input aria-label='Dialog search' />
      </dialog>
    ),
    type: 'custom',
  },
];

const FloatingFormPage = () => (
  <Form<Values> cancelTo='/' fields={FLOATING_FIELDS} mode='create' />
);

const FormInDialogPage = () => (
  <dialog open>
    <FormPage />
  </dialog>
);

const renderForm = (Component = FormPage) => {
  const Stub = createRoutesStub([{ Component, path: '/' }]);

  return render(<Stub />);
};

const stubLayout = ({ fieldBottom, footerTop }: Layout) => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const isField = this.tagName === 'INPUT';

      return DOMRect.fromRect({
        height: 36,
        width: 300,
        x: 0,
        y: isField ? fieldBottom - 36 : footerTop,
      });
    },
  );
};

const runFrames = () => {
  for (const frame of frames.splice(0)) frame(0);
};

const focusField = () => {
  fireEvent.focusIn(screen.getByRole('textbox', { name: 'Name' }));
};

beforeEach(() => {
  scrollIntoView.mockClear();
  frames.length = 0;
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    value: scrollIntoView,
  });
  vi.stubGlobal('requestAnimationFrame', (frame: FrameRequestCallback) => {
    frames.push(frame);

    return frames.length;
  });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect() {}

      public observe() {}
    },
  );
});

afterEach(() => {
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  cleanup();
});

describe('Form footer block size', () => {
  it('hands the footer block size to the fields through the form', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(57);

    const { container } = renderForm();
    const form = container.querySelector('form');
    const expected = Object.entries(
      stylex.props(formBodyStyles.footerBlockSize('57px')).style ?? {},
    );

    expect(expected).not.toHaveLength(0);
    expect(
      expected.map(([property]) => form?.style.getPropertyValue(property)),
    ).toEqual(expected.map(([, value]) => String(value)));
  });
});

describe('Form footer pinning', () => {
  it('pins the footer and clips the fields only while the end of the form is below the fold', () => {
    const callbacks: ((entries: readonly object[]) => void)[] = [];

    vi.stubGlobal(
      'IntersectionObserver',
      class {
        public constructor(callback: (entries: readonly object[]) => void) {
          callbacks.push(callback);
        }

        public disconnect() {}

        public observe() {}
      },
    );

    const { container } = renderForm();
    const form = container.querySelector('form');
    const pinned = (
      stylex.props(formBodyStyles.pinnedFooter).className ?? ''
    ).split(' ');
    const isPinned = () =>
      pinned.every((className) => form?.classList.contains(className));
    const states = [false, true].map((isIntersecting) => {
      act(() => {
        for (const callback of callbacks)
          callback([
            {
              boundingClientRect: { top: 950 },
              isIntersecting,
              rootBounds: { top: 0 },
            },
          ]);
      });

      return isPinned();
    });

    expect(form?.lastElementChild?.tagName).toBe('DIV');
    expect(form?.lastElementChild?.childElementCount).toBe(0);
    expect(states).toEqual([true, false]);
  });
});

describe('Form footer and the focused field', () => {
  it('brings a field the footer covers to the middle of its scroll container', () => {
    renderForm();
    stubLayout({ fieldBottom: FOOTER_TOP + 20, footerTop: FOOTER_TOP });

    focusField();
    runFrames();

    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
      behavior: 'instant',
      block: 'center',
    });
    expect(scrollIntoView.mock.contexts[0]).toBe(
      screen.getByRole('textbox', { name: 'Name' }),
    );
  });

  it('reads the layout a frame later, after the browser has scrolled the field into view', () => {
    renderForm();
    stubLayout({ fieldBottom: FOOTER_TOP + 20, footerTop: FOOTER_TOP });

    focusField();

    expect(scrollIntoView).not.toHaveBeenCalled();

    runFrames();

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('leaves a field that ends at the footer edge or above it where it is', () => {
    renderForm();

    for (const fieldBottom of [FOOTER_TOP, FOOTER_TOP - 20]) {
      stubLayout({ fieldBottom, footerTop: FOOTER_TOP });
      focusField();
      runFrames();
    }

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('leaves the footer buttons and the controls after the footer alone', () => {
    renderForm();
    stubLayout({ fieldBottom: FOOTER_TOP + 20, footerTop: FOOTER_TOP });

    fireEvent.focusIn(screen.getByRole('button', { name: 'Cancel' }));
    fireEvent.focusIn(
      screen.getByRole('button', { hidden: true, name: 'Keep Editing' }),
    );
    runFrames();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('leaves a control inside a popover or a dialog in the fields alone', () => {
    renderForm(FloatingFormPage);
    stubLayout({ fieldBottom: FOOTER_TOP + 20, footerTop: FOOTER_TOP });

    fireEvent.focusIn(
      screen.getByRole('textbox', { hidden: true, name: 'Popover search' }),
    );
    fireEvent.focusIn(screen.getByRole('textbox', { name: 'Dialog search' }));
    runFrames();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('still brings a covered field into view when the form itself is in a dialog', () => {
    renderForm(FormInDialogPage);
    stubLayout({ fieldBottom: FOOTER_TOP + 20, footerTop: FOOTER_TOP });

    focusField();
    runFrames();

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('does nothing when the form is gone before the frame runs', () => {
    const { unmount } = renderForm();
    stubLayout({ fieldBottom: FOOTER_TOP + 20, footerTop: FOOTER_TOP });

    focusField();
    unmount();

    expect(runFrames).not.toThrow();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
