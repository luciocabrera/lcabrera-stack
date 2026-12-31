// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { useState } from 'react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { FieldNode, FormFooterAction } from './Form.types';

import { Form } from './Form.component';
import { styles as formBodyStyles } from './FormBody/FormBody.stylex';

type EndReport = (entries: readonly object[]) => void;

type FooterObserver = {
  readonly disconnect: ReturnType<typeof vi.fn>;
  readonly targets: Element[];
};

type Layout = {
  readonly fieldBottom: number;
  readonly footerTop: number;
  readonly regionBottom?: number;
};

type Values = { readonly name: string };

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

const FOOTER_TOP = 800;

const scrollIntoView = vi.fn();
const frames: FrameRequestCallback[] = [];
const endReports: EndReport[] = [];
const footerObservers: FooterObserver[] = [];

const PREVIEW: FormFooterAction<Values> = {
  label: 'Preview',
  onClick: () => {},
};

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

const InFlowFooterPage = () => (
  <Form<Values>
    cancelTo='/'
    fields={FIELDS}
    isFooterPinned={false}
    mode='create'
  />
);

const FloatingFormPage = () => (
  <Form<Values> cancelTo='/' fields={FLOATING_FIELDS} mode='create' />
);

const TabbedFormPage = () => (
  <Form<Values>
    cancelTo='/'
    fields={[{ tabs: [{ fields: FIELDS, label: 'Details' }], type: 'tab' }]}
    mode='create'
  />
);

const FormInDialogPage = () => (
  <dialog open>
    <FormPage />
  </dialog>
);

type TogglingFooterPageProps = {
  readonly initialFooterActions: readonly FormFooterAction<Values>[];
};

const TogglingFooterPage = ({
  initialFooterActions,
}: TogglingFooterPageProps) => {
  const [footerActions, setFooterActions] = useState(initialFooterActions);

  return (
    <>
      <Form<Values>
        fields={FIELDS}
        footerActions={footerActions}
        hasSubmit={false}
        mode='create'
      />
      <button
        onClick={() => {
          setFooterActions([PREVIEW]);
        }}
        type='button'
      >
        Add footer
      </button>
      <button
        onClick={() => {
          setFooterActions([]);
        }}
        type='button'
      >
        Remove footer
      </button>
    </>
  );
};

const LateFooterPage = () => <TogglingFooterPage initialFooterActions={[]} />;

const EarlyFooterPage = () => (
  <TogglingFooterPage initialFooterActions={[PREVIEW]} />
);

const renderForm = (Component = FormPage) => {
  const Stub = createRoutesStub([{ Component, path: '/' }]);

  return render(<Stub />);
};

const stubLayout = ({ fieldBottom, footerTop, regionBottom }: Layout) => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const isField = this.matches('input, [role="tabpanel"]');
      const isRegion =
        regionBottom !== undefined &&
        this.parentElement?.tagName === 'FORM' &&
        this.querySelector('input:not([type="hidden"])') !== null;

      if (isRegion) {
        return DOMRect.fromRect({
          height: 36,
          width: 300,
          x: 0,
          y: regionBottom - 36,
        });
      }

      return DOMRect.fromRect({
        height: 36,
        width: 300,
        x: 0,
        y: isField ? fieldBottom - 36 : footerTop,
      });
    },
  );
};

const reportEnd = (isIntersecting: boolean) => {
  act(() => {
    for (const report of endReports)
      report([
        {
          boundingClientRect: { top: 950 },
          isIntersecting,
          rootBounds: { top: 0 },
        },
      ]);
  });
};

const clipFieldsRegion = () => {
  screen
    .getByRole('textbox', { name: 'Name' })
    .closest<HTMLElement>('form > *')
    ?.style.setProperty('overflow-y', 'auto');
};

const isPinned = (form: HTMLFormElement | null) =>
  (stylex.props(formBodyStyles.pinnedFooter).className ?? '')
    .split(' ')
    .every((className) => form?.classList.contains(className));

const runFrames = () => {
  for (const frame of frames.splice(0)) frame(0);
};

const focusField = () => {
  fireEvent.focusIn(screen.getByRole('textbox', { name: 'Name' }));
};

const readBlockSize = (form: HTMLFormElement | null) =>
  Object.keys(stylex.props(formBodyStyles.footerBlockSize('0px')).style ?? {})
    .map((property) => form?.style.getPropertyValue(property))
    .join(' ');

const expectedBlockSize = (blockSize: string) =>
  Object.values(
    stylex.props(formBodyStyles.footerBlockSize(blockSize)).style ?? {},
  )
    .map(String)
    .join(' ');

const toggleFooter = (name: 'Add footer' | 'Remove footer') => {
  fireEvent.click(screen.getByRole('button', { name }));
};

const getFooter = () =>
  screen.getByRole('button', { name: 'Preview' }).closest('form > div');

const observersOf = (target: Element | null) =>
  footerObservers.filter(
    ({ targets }) => target !== null && targets.includes(target),
  );

const stubFooterObserver = () => {
  footerObservers.length = 0;
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(57);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect = vi.fn();
      public readonly targets: Element[] = [];

      public constructor() {
        footerObservers.push({
          disconnect: this.disconnect,
          targets: this.targets,
        });
      }

      public observe(target: Element) {
        this.targets.push(target);
      }
    },
  );
};

const stubCoveredField = () => {
  stubLayout({ fieldBottom: FOOTER_TOP + 20, footerTop: FOOTER_TOP });
};

beforeEach(() => {
  scrollIntoView.mockClear();
  frames.length = 0;
  endReports.length = 0;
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
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      public constructor(report: EndReport) {
        endReports.push(report);
      }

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
    const { container } = renderForm();
    const form = container.querySelector('form');
    const states = [false, true].map((isIntersecting) => {
      reportEnd(isIntersecting);

      return isPinned(form);
    });

    expect(form?.lastElementChild?.tagName).toBe('DIV');
    expect(form?.lastElementChild?.childElementCount).toBe(0);
    expect(states).toEqual([true, false]);
  });
});

describe('Form isFooterPinned={false}', () => {
  it('leaves the footer after the last field while the end of the form is below the fold', () => {
    const { container } = renderForm(InFlowFooterPage);
    reportEnd(false);

    expect(isPinned(container.querySelector('form'))).toBe(false);
  });

  it('leaves the scroll position to the browser when a field takes focus', () => {
    renderForm(InFlowFooterPage);
    reportEnd(false);
    stubLayout({ fieldBottom: FOOTER_TOP + 20, footerTop: FOOTER_TOP });

    focusField();
    runFrames();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});

describe('Form footer and the focused field', () => {
  it('brings a field the footer covers to the middle of its scroll container', () => {
    const { container } = renderForm();
    stubLayout({ fieldBottom: FOOTER_TOP + 20, footerTop: FOOTER_TOP });

    expect(isPinned(container.querySelector('form'))).toBe(true);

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

  it('leaves the scroll position alone when a tab panel takes focus, whose end the footer covers', () => {
    renderForm(TabbedFormPage);
    stubLayout({ fieldBottom: FOOTER_TOP + 3000, footerTop: FOOTER_TOP });

    fireEvent.focusIn(screen.getByRole('tabpanel'));
    runFrames();

    expect(scrollIntoView).not.toHaveBeenCalled();

    focusField();
    runFrames();

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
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

  it('leaves a field alone while the end of the form is in view, so the footer is not pinned', () => {
    const { container } = renderForm();
    reportEnd(true);
    stubLayout({ fieldBottom: FOOTER_TOP + 20, footerTop: FOOTER_TOP });

    expect(isPinned(container.querySelector('form'))).toBe(false);

    focusField();
    runFrames();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('leaves a field alone that its own scrolling fields region cuts off above the footer', () => {
    const { container } = renderForm();
    clipFieldsRegion();

    for (const regionBottom of [FOOTER_TOP, FOOTER_TOP - 20]) {
      stubLayout({
        fieldBottom: FOOTER_TOP + 200,
        footerTop: FOOTER_TOP,
        regionBottom,
      });
      focusField();
      runFrames();
    }

    expect(isPinned(container.querySelector('form'))).toBe(true);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('brings a field into view when its scrolling region runs under the footer', () => {
    renderForm();
    clipFieldsRegion();
    stubLayout({
      fieldBottom: FOOTER_TOP + 200,
      footerTop: FOOTER_TOP,
      regionBottom: FOOTER_TOP + 1,
    });

    focusField();
    runFrames();

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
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

describe('Form footer that mounts after the form', () => {
  beforeEach(stubFooterObserver);

  it('reserves no block size while the form has no footer', () => {
    const { container } = renderForm(LateFooterPage);

    expect(screen.queryByRole('button', { name: 'Preview' })).toBeNull();
    expect(readBlockSize(container.querySelector('form'))).toBe(
      expectedBlockSize('0px'),
    );
  });

  it('measures and observes a footer that appears after mount', () => {
    const { container } = renderForm(LateFooterPage);
    toggleFooter('Add footer');

    expect(readBlockSize(container.querySelector('form'))).toBe(
      expectedBlockSize('57px'),
    );
    expect(observersOf(getFooter())).toHaveLength(1);
  });

  it('returns the block size to zero and stops observing when the footer goes', () => {
    const { container } = renderForm(LateFooterPage);
    toggleFooter('Add footer');
    const footer = getFooter();
    toggleFooter('Remove footer');

    expect(readBlockSize(container.querySelector('form'))).toBe(
      expectedBlockSize('0px'),
    );
    expect(observersOf(footer)[0]?.disconnect).toHaveBeenCalledTimes(1);
  });

  it('returns the block size to zero when a footer the form mounted with goes', () => {
    const { container } = renderForm(EarlyFooterPage);
    const form = container.querySelector('form');

    expect(readBlockSize(form)).toBe(expectedBlockSize('57px'));

    const footer = getFooter();
    toggleFooter('Remove footer');

    expect(readBlockSize(form)).toBe(expectedBlockSize('0px'));
    expect(observersOf(footer)[0]?.disconnect).toHaveBeenCalledTimes(1);
  });

  it('measures and observes the footer again when it comes back', () => {
    const { container } = renderForm(LateFooterPage);
    toggleFooter('Add footer');
    const removed = getFooter();
    toggleFooter('Remove footer');
    toggleFooter('Add footer');
    const [observer, ...rest] = observersOf(getFooter());

    expect(getFooter()).not.toBe(removed);
    expect(readBlockSize(container.querySelector('form'))).toBe(
      expectedBlockSize('57px'),
    );
    expect(rest).toHaveLength(0);
    expect(observer?.disconnect).not.toHaveBeenCalled();
  });

  it('stops observing the footer when the form unmounts', () => {
    const { unmount } = renderForm(EarlyFooterPage);
    const footer = getFooter();
    unmount();

    expect(observersOf(footer)[0]?.disconnect).toHaveBeenCalledTimes(1);
  });

  it('leaves a focused field alone while there is no footer to cover it', () => {
    renderForm(LateFooterPage);
    stubCoveredField();
    focusField();
    runFrames();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('brings a field the late footer covers into view', () => {
    renderForm(LateFooterPage);
    toggleFooter('Add footer');
    stubCoveredField();
    focusField();
    runFrames();

    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('leaves a focused field alone once the footer has gone', () => {
    renderForm(LateFooterPage);
    toggleFooter('Add footer');
    toggleFooter('Remove footer');
    stubCoveredField();
    focusField();
    runFrames();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
