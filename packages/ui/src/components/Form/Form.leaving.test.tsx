// @vitest-environment jsdom

import type { ReactNode } from 'react';
import type { ActionFunction } from 'react-router';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createRef } from 'react';
import {
  createMemoryRouter,
  Link,
  redirect,
  RouterProvider,
  useNavigate,
} from 'react-router';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import { isUnloadStopped } from '#ui/utils/tests/isUnloadStopped.util';
import { pressInOpenDialog } from '#ui/utils/tests/pressInOpenDialog.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

import type { FieldNode, FormHandle, FormProps } from './Form.types';

import { Form } from './Form.component';

type RenderFormArgs = Partial<FormProps<Values>> & {
  readonly after?: ReactNode;
  readonly before?: ReactNode;
  readonly onSave?: ActionFunction;
};

type Values = { readonly name: string };

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

const Back = () => {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => {
        void navigate(-1);
      }}
      type='button'
    >
      Browser back
    </button>
  );
};

const renderForm = ({
  after,
  before,
  onSave = () => redirect('/saved'),
  ...props
}: RenderFormArgs = {}) => {
  const router = createMemoryRouter(
    [
      {
        action: onSave,
        element: (
          <>
            <Link to='/away'>Away</Link>
            <Link to='/edit?tab=2'>Second tab</Link>
            <Back />
            {before}
            <Form<Values>
              cancelTo='/list'
              fields={FIELDS}
              initialValues={{ name: 'Ada' }}
              mode='edit'
              submitLabel='Save'
              {...props}
            />
            {after}
          </>
        ),
        path: '/edit',
      },
      { action: onSave, element: <p>Save page</p>, path: '/save' },
      { element: <p>Before page</p>, path: '/before' },
      { element: <p>Away page</p>, path: '/away' },
      { element: <p>List page</p>, path: '/list' },
      { element: <p>Saved page</p>, path: '/saved' },
    ],
    { initialEntries: ['/before', '/edit'], initialIndex: 1 },
  );

  render(<RouterProvider router={router} />);
};

const type = (value: string) => {
  fireEvent.change(screen.getByRole('textbox'), { target: { value } });
};

const press = (name: string) => {
  fireEvent.click(screen.getByText(name));
};

const findOpenDialog = () =>
  waitFor(() => {
    const dialog = document.querySelector('dialog[open]');
    expect(dialog?.textContent).toContain('Discard changes?');

    return dialog;
  });

beforeEach(stubPopoverAndDialog);
afterEach(cleanup);

describe('Form with unsaved changes', () => {
  it.each([
    { how: 'Away', page: 'Away page', way: 'a link' },
    { how: 'Browser back', page: 'Before page', way: 'the back button' },
    { how: 'Cancel', page: 'List page', way: 'Cancel' },
  ])(
    'asks once before $way leaves it, and stays or leaves as answered',
    async ({ how, page }) => {
      renderForm();
      type('Grace');

      press(how);
      await pressInOpenDialog('Keep Editing');

      expect(document.querySelector('dialog[open]')).toBeNull();
      expect(screen.getByRole<HTMLInputElement>('textbox').value).toBe('Grace');

      press(how);
      await pressInOpenDialog('Discard Changes');

      expect(await screen.findByText(page)).toBeDefined();
    },
  );

  it.each([
    { name: 'nothing was typed', typed: [] },
    { name: 'the text was put back as it was', typed: ['Grace', 'Ada'] },
  ])('leaves at once when $name', async ({ typed }) => {
    renderForm();
    for (const value of typed) type(value);

    expect(isUnloadStopped()).toBe(false);

    press('Away');

    expect(await screen.findByText('Away page')).toBeDefined();
  });

  it.each(['currency', 'number'] as const)(
    'does not count a %s typed in an empty field and erased again',
    (type) => {
      const router = createMemoryRouter([
        {
          element: (
            <Form<{ readonly price: number }>
              cancelTo='/list'
              fields={[{ accessor: 'price', label: 'Price', type }]}
              mode='create'
              submitLabel='Save'
            />
          ),
          path: '/',
        },
      ]);
      render(<RouterProvider router={router} />);
      const input = screen.getByLabelText('Price');

      fireEvent.change(input, { target: { value: '1' } });
      expect(isUnloadStopped()).toBe(true);

      fireEvent.change(input, { target: { value: '' } });
      expect(isUnloadStopped()).toBe(false);
    },
  );

  it('does not ask when only the search params change', async () => {
    renderForm();
    type('Grace');
    press('Second tab');
    await act(async () => {});

    expect(document.querySelectorAll('dialog')).toHaveLength(1);

    press('Away');
    await findOpenDialog();
  });

  it('asks nothing after reset makes the values the starting point', async () => {
    const ref = createRef<FormHandle<Values>>();
    renderForm({ ref });
    type('Grace');
    act(() => {
      ref.current?.reset({ name: 'Grace' });
    });
    press('Away');

    expect(await screen.findByText('Away page')).toBeDefined();
  });

  it.each([
    { isAsked: true, props: {}, when: 'has cancelTo' },
    {
      isAsked: false,
      props: { cancelTo: undefined },
      when: 'has no cancelTo',
    },
    {
      isAsked: false,
      props: { shouldAskBeforeLeaving: false },
      when: 'has cancelTo and is told not to ask',
    },
    {
      isAsked: true,
      props: { cancelTo: undefined, shouldAskBeforeLeaving: true },
      when: 'has no cancelTo and is told to ask',
    },
  ])(
    'stops a link and a closed tab: $isAsked, when it $when',
    async ({ isAsked, props }) => {
      renderForm(props);
      type('Grace');

      expect(isUnloadStopped()).toBe(isAsked);

      press('Away');
      await (isAsked ? findOpenDialog() : screen.findByText('Away page'));
    },
  );

  it('leaves at once on Cancel when it is told not to ask', async () => {
    renderForm({ shouldAskBeforeLeaving: false });
    type('Grace');
    press('Cancel');

    expect(await screen.findByText('List page')).toBeDefined();
  });

  it.each([{ place: 'before' }, { place: 'after' }] as const)(
    'asks once on its Cancel about a form $place it that does ask',
    async ({ place }) => {
      renderForm({
        [place]: (
          <Form<{ readonly note: string }>
            fields={[{ accessor: 'note', label: 'Note', type: 'text' }]}
            mode='create'
            shouldAskBeforeLeaving
            submitLabel='Send'
          />
        ),
        shouldAskBeforeLeaving: false,
      });
      fireEvent.change(screen.getByLabelText('Name'), {
        target: { value: 'Grace' },
      });
      fireEvent.change(screen.getByLabelText('Note'), {
        target: { value: 'Call back' },
      });

      press('Cancel');
      await pressInOpenDialog('Keep Editing');

      expect(document.querySelector('dialog[open]')).toBeNull();
      expect(screen.getByLabelText<HTMLInputElement>('Note').value).toBe(
        'Call back',
      );

      press('Cancel');
      await pressInOpenDialog('Discard Changes');

      expect(await screen.findByText('List page')).toBeDefined();
    },
  );

  it('does not ask in view mode', async () => {
    const ref = createRef<FormHandle<Values>>();
    renderForm({ mode: 'view', ref });
    act(() => {
      ref.current?.setValues({ name: 'Grace' });
    });
    press('Away');

    expect(await screen.findByText('Away page')).toBeDefined();
  });
});

describe('Form that is being sent', () => {
  it.each([
    { name: 'to its own route', props: {} },
    { name: 'to another route', props: { action: '/save' } },
    { name: 'with a fetcher', props: { submission: 'fetcher' } },
    {
      name: 'after a question of its own',
      props: {
        action: '/save',
        toConfirmation: () => ({
          confirmLabel: 'Yes',
          kind: 'always',
          title: 'Sure?',
        }),
      },
    },
  ] satisfies readonly { name: string; props: RenderFormArgs }[])(
    'is not asked about when sent $name',
    async ({ props }) => {
      renderForm(props);
      type('Grace');
      press('Save');
      if ('toConfirmation' in props) press('Yes');

      expect(await screen.findByText('Saved page')).toBeDefined();
      expect(isUnloadStopped()).toBe(false);
    },
  );

  it.each(['navigation', 'fetcher'] as const)(
    'asks again after a %s submit the server refused',
    async (submission) => {
      const { promise, resolve } = Promise.withResolvers<undefined>();
      renderForm({
        onSave: async () => {
          await promise;

          return { isRefused: true };
        },
        submission,
      });
      type('Grace');
      press('Save');

      await waitFor(() => {
        expect(isUnloadStopped()).toBe(false);
      });
      resolve(undefined);
      await waitFor(() => {
        expect(isUnloadStopped()).toBe(true);
      });

      press('Away');
      await findOpenDialog();
    },
  );

  it('asks about what is typed after a submit without changes', async () => {
    renderForm({ mode: 'create', onSave: () => ({ isRefused: true }) });
    press('Save');
    await act(async () => {});
    type('Grace');
    press('Away');

    expect(await findOpenDialog()).not.toBeNull();
  });
});
