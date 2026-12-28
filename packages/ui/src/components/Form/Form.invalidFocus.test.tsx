// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createContext, use, useState } from 'react';
import { createRoutesStub, data, useActionData } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type {
  FieldClientValidation,
  FieldErrors,
  FieldNode,
  FormProps,
  LeafFieldDef,
} from './Form.types';

import { Form } from './Form.component';

type FieldCase = {
  readonly extra: object;
  readonly name: string;
  readonly role: string;
};

type TypeTextArgs = {
  readonly control: HTMLElement;
  readonly value: string;
};

type Values = { readonly first: string; readonly second: string };

const OPTIONS = [
  { label: 'Alpha', value: 'alpha' },
  { label: 'Beta', value: 'beta' },
];

const REQUIRED: FieldClientValidation = { required: true };

const first: LeafFieldDef<Values> = {
  accessor: 'first',
  clientValidation: REQUIRED,
  label: 'First',
  type: 'text',
};

const second: LeafFieldDef<Values> = {
  accessor: 'second',
  clientValidation: REQUIRED,
  label: 'Second',
  type: 'text',
};

const FIELD_CASES: readonly FieldCase[] = [
  { extra: { type: 'text' }, name: 'text', role: 'textbox' },
  { extra: { type: 'textarea' }, name: 'textarea', role: 'textbox' },
  { extra: { type: 'number' }, name: 'number', role: 'textbox' },
  { extra: { type: 'currency' }, name: 'currency', role: 'textbox' },
  {
    extra: { options: OPTIONS, type: 'select' },
    name: 'select',
    role: 'button',
  },
];

const scrollIntoView = vi.fn();

const submit = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
};

const FormPropsContext = createContext<Partial<FormProps<Values>>>({});

const FormPage = () => (
  <Form<Values>
    fields={[first, second]}
    mode='create'
    submitLabel='Send'
    {...use(FormPropsContext)}
  />
);

const renderForm = (props: Partial<FormProps<Values>>) => {
  const action = vi.fn(() => data({}));
  const Stub = createRoutesStub([{ action, Component: FormPage, path: '/' }]);

  render(
    <FormPropsContext value={props}>
      <Stub />
    </FormPropsContext>,
  );

  return action;
};

const ServerFormPage = () => {
  const { serverErrors } = use(FormPropsContext);
  const result = useActionData<{ readonly errors: FieldErrors<Values> }>();
  const [count, setCount] = useState(0);
  const errors = result?.errors ?? serverErrors;

  return (
    <>
      <Form<Values>
        fields={[first, second]}
        initialValues={{ first: 'Ada', second: 'Lovelace' }}
        mode='create'
        serverErrors={errors && { ...errors }}
        submitLabel='Send'
      />
      <button
        onClick={() => {
          setCount(count + 1);
        }}
        type='button'
      >
        Render again {count}
      </button>
    </>
  );
};

const renderServerForm = (serverErrors?: FieldErrors<Values>) => {
  const answers: ((errors: FieldErrors<Values>) => void)[] = [];
  const action = async () => {
    const errors = await new Promise<FieldErrors<Values>>((resolve) => {
      answers.push(resolve);
    });

    return data({ errors }, { status: 400 });
  };
  const Stub = createRoutesStub([
    { action, Component: ServerFormPage, path: '/' },
  ]);
  render(
    <FormPropsContext value={{ serverErrors }}>
      <Stub />
    </FormPropsContext>,
  );

  return async (errors: FieldErrors<Values>) => {
    await waitFor(() => {
      expect(answers).toHaveLength(1);
    });
    answers.pop()?.(errors);
  };
};

const rerender = () => {
  fireEvent.click(screen.getByRole('button', { name: /^Render again/ }));
};

const getFirst = () => screen.getByRole('textbox', { name: /^First/ });
const getSecond = () => screen.getByRole('textbox', { name: /^Second/ });

const typeText = ({ control, value }: TypeTextArgs) => {
  fireEvent.change(control, { target: { value } });
};

beforeEach(() => {
  scrollIntoView.mockClear();
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    value: scrollIntoView,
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
  vi.unstubAllGlobals();
  cleanup();
});

describe('a submit that fails in the browser', () => {
  it('focuses the first invalid field and scrolls to it without animation', () => {
    renderForm({});
    const focus = vi.spyOn(getFirst(), 'focus');

    submit();

    expect(document.activeElement).toBe(getFirst());
    expect(focus).toHaveBeenCalledExactlyOnceWith({
      focusVisible: true,
      preventScroll: true,
    });
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({
      behavior: 'instant',
      block: 'center',
    });
    expect(scrollIntoView.mock.contexts[0]).toBe(getFirst());
  });

  it('skips the fields that are valid', () => {
    renderForm({ initialValues: { first: 'Ada' } });

    submit();

    expect(document.activeElement).toBe(getSecond());
  });

  it('comes back to the field on every failed submit', () => {
    renderForm({});

    submit();
    getSecond().focus();
    submit();

    expect(document.activeElement).toBe(getFirst());
  });

  it('leaves the focus alone while the reader types', () => {
    renderForm({});

    submit();
    getSecond().focus();
    typeText({ control: getSecond(), value: 'a' });
    typeText({ control: getFirst(), value: '' });

    expect(document.activeElement).toBe(getSecond());
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it.each(FIELD_CASES)('reaches a $name field', ({ extra, role }) => {
    renderForm({
      fields: [{ ...first, ...extra } as LeafFieldDef<Values>, second],
    });

    submit();

    expect(document.activeElement).toBe(
      screen.getByRole(role, { name: /^First/ }),
    );
  });

  it('reaches a date field', () => {
    renderForm({ fields: [{ ...first, type: 'date' }, second] });

    submit();

    expect(document.activeElement).toBe(screen.getByLabelText(/^First/));
  });

  it('reaches the first option of a radio field', () => {
    renderForm({
      fields: [{ ...first, options: OPTIONS, type: 'radio' }, second],
    });

    submit();

    expect(document.activeElement).toBe(
      screen.getByRole('radio', { name: 'Alpha' }),
    );
  });

  it('reaches a custom control that carries the field id', () => {
    renderForm({
      fields: [
        {
          ...first,
          renderField: ({ fieldId }) => (
            <button id={fieldId} type='button'>
              Pick
            </button>
          ),
          type: 'custom',
        },
      ],
    });

    submit();

    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: /^First/ }),
    );
  });

  it('scrolls to the error of a custom control without the field id', () => {
    renderForm({
      fields: [
        { ...first, renderField: () => <p>Nothing here</p>, type: 'custom' },
        second,
      ],
    });

    submit();

    expect(scrollIntoView.mock.contexts).toEqual([
      screen.getByText('First is required.'),
    ]);
    expect(document.activeElement).not.toBe(getSecond());
  });

  it('reaches the first of two controls that share one value', () => {
    renderForm({ fields: [first, { fields: [first], type: 'group' }] });

    submit();

    expect(document.activeElement).toBe(
      screen.getAllByRole('textbox', { name: /^First/ })[0],
    );
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('focuses the field where the page cannot scroll', () => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    renderForm({});

    submit();

    expect(document.activeElement).toBe(getFirst());
  });
});

describe('an invalid field that is not shown', () => {
  it('opens its collapsed group and leaves it open', () => {
    renderForm({
      fields: [
        second,
        {
          collapsible: true,
          defaultCollapsed: true,
          fields: [first],
          label: 'Details',
          type: 'group',
        },
      ],
      initialValues: { second: 'Ada' },
    });
    const toggle = screen.getByRole('button', { name: 'Details' });

    submit();

    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(getFirst());

    typeText({ control: getFirst(), value: 'Ada' });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('leaves a collapsed group closed when the field is elsewhere', () => {
    renderForm({
      fields: [
        first,
        {
          collapsible: true,
          defaultCollapsed: true,
          fields: [second],
          label: 'Details',
          type: 'group',
        },
      ],
    });
    const toggle = screen.getByRole('button', { name: 'Details' });

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    submit();

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(getFirst());
  });

  it('selects its tab, opens the group inside it and lets the reader leave', () => {
    const fields: readonly FieldNode<Values>[] = [
      {
        tabs: [
          { fields: [second], label: 'One' },
          {
            fields: [
              {
                collapsible: true,
                defaultCollapsed: true,
                fields: [first],
                label: 'Details',
                type: 'group',
              },
            ],
            label: 'Two',
          },
        ],
        type: 'tab',
      },
    ];
    renderForm({ fields, initialValues: { second: 'Ada' } });
    expect(
      screen.getByRole('tab', { name: 'One' }).getAttribute('aria-selected'),
    ).toBe('true');

    submit();

    const two = screen.getByRole('tab', { name: 'Two' });
    expect(two.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(getFirst());

    fireEvent.click(screen.getByRole('tab', { name: 'One' }));
    expect(two.getAttribute('aria-selected')).toBe('false');
  });
});

describe('a submit that does not fail', () => {
  it('sends the form and moves nothing', async () => {
    const action = renderForm({
      initialValues: { first: 'Ada', second: 'Lovelace' },
    });

    submit();

    await waitFor(() => {
      expect(action).toHaveBeenCalledTimes(1);
    });
    expect(document.activeElement).toBe(document.body);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('does nothing in edit mode without a change', () => {
    const action = renderForm({ mode: 'edit' });

    const form = screen.getByRole('button', { name: 'Send' }).closest('form');
    fireEvent.submit(form as HTMLFormElement);

    expect(action).not.toHaveBeenCalled();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(document.activeElement).toBe(document.body);
  });
});

describe('errors from the server', () => {
  it('move the focus once', async () => {
    const answer = renderServerForm();

    submit();
    await answer({ second: 'Taken' });
    await waitFor(() => {
      expect(document.activeElement).toBe(getSecond());
    });

    getFirst().focus();
    typeText({ control: getFirst(), value: 'Grace' });
    rerender();

    expect(document.activeElement).toBe(getFirst());
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('show without moving the focus when the form first renders with them', () => {
    renderServerForm({ first: 'Taken' });
    rerender();

    expect(screen.getByRole('alert').textContent).toBe('Taken');
    expect(document.activeElement).toBe(document.body);
    expect(scrollIntoView).not.toHaveBeenCalled();
  });

  it('wait for the new answer when the old ones render during a submit', async () => {
    const answer = renderServerForm({ first: 'Old' });

    submit();
    await waitFor(() => {
      expect(
        screen
          .getByRole('button', { name: 'Send' })
          .getAttribute('aria-disabled'),
      ).toBe('true');
    });
    rerender();
    expect(document.activeElement).toBe(document.body);

    await answer({ second: 'Taken' });

    await waitFor(() => {
      expect(document.activeElement).toBe(getSecond());
    });
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it('move the focus while the page still reloads its data', async () => {
    const loader = vi
      .fn()
      .mockReturnValueOnce({})
      .mockReturnValue(new Promise(() => {}));
    const Stub = createRoutesStub([
      {
        action: () => ({ errors: { second: 'Taken' } }),
        Component: ServerFormPage,
        HydrateFallback: () => undefined,
        loader,
        path: '/',
      },
    ]);
    render(<Stub />);
    await screen.findByRole('button', { name: 'Send' });

    submit();

    await waitFor(() => {
      expect(document.activeElement).toBe(getSecond());
    });
    expect(loader).toHaveBeenCalledTimes(2);
  });

  it('leave the focus alone when the reader typed before they arrived', async () => {
    const answer = renderServerForm();

    submit();
    getFirst().focus();
    typeText({ control: getFirst(), value: 'Grace' });
    await answer({ second: 'Taken' });

    expect(await screen.findByText('Taken')).toBeDefined();
    expect(document.activeElement).toBe(getFirst());
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
