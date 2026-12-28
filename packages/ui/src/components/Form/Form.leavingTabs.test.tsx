// @vitest-environment jsdom

import type { ReactNode } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createRef, StrictMode, useState } from 'react';
import {
  createMemoryRouter,
  Link,
  redirect,
  RouterProvider,
} from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { Tabs } from '#ui/components/Tabs';
import { isUnloadStopped } from '#ui/utils/tests/isUnloadStopped.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

import type { FieldNode, FormHandle, FormProps } from './Form.types';

import { Form } from './Form.component';

type Values = { readonly name: string };

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

const EditForm = (props: Partial<FormProps<Values>>) => (
  <Form<Values>
    cancelTo='/list'
    fields={FIELDS}
    initialValues={{ name: 'Ada' }}
    mode='edit'
    submitLabel='Save'
    {...props}
  />
);

const TwoTabs = ({
  first,
  second = <p>Nothing here</p>,
}: {
  readonly first: ReactNode;
  readonly second?: ReactNode;
}) => (
  <Tabs
    tabs={[
      { children: first, header: 'First', key: 'first' },
      { children: second, header: 'Second', key: 'second' },
    ]}
  />
);

const RemovableForm = () => {
  const [isShown, setIsShown] = useState(true);

  return (
    <>
      <button
        onClick={() => {
          setIsShown(false);
        }}
        type='button'
      >
        Remove
      </button>
      <TwoTabs first={isShown && <EditForm />} />
    </>
  );
};

const renderPage = (page: ReactNode) => {
  const router = createMemoryRouter(
    [
      {
        action: () => redirect('/list'),
        element: (
          <>
            <Link to='/away'>Away</Link>
            {page}
          </>
        ),
        path: '/edit',
      },
      { element: <p>Before page</p>, path: '/before' },
      { element: <p>Away page</p>, path: '/away' },
      { element: <p>List page</p>, path: '/list' },
    ],
    { initialEntries: ['/before', '/edit'], initialIndex: 1 },
  );

  const { rerender } = render(<RouterProvider router={router} />);

  return { rerender, router };
};

const listInputs = () => [
  ...document.querySelectorAll<HTMLInputElement>('input[name="name"]'),
];

type TypeArgs = { readonly index?: number; readonly value: string };

const type = ({ index = 0, value }: TypeArgs) => {
  const input = listInputs()[index];
  expect(input).toBeDefined();
  if (input) fireEvent.change(input, { target: { value } });
};

const openTab = (name: string) => {
  fireEvent.click(screen.getByRole('tab', { name }));
};

const leave = () => {
  fireEvent.click(screen.getByText('Away'));
};

const listOpenDialogs = () => [...document.querySelectorAll('dialog[open]')];

const answer = async (name: string) => {
  await waitFor(() => {
    expect(listOpenDialogs()).toHaveLength(1);
  });
  const button = [
    ...(listOpenDialogs()[0]?.querySelectorAll('button') ?? []),
  ].find(({ textContent }) => textContent === name);
  expect(button).toBeDefined();
  if (button) fireEvent.click(button);
};

beforeEach(stubPopoverAndDialog);
afterEach(cleanup);

describe('Form with unsaved changes in a closed tab', () => {
  it.each([
    { tree: 'plain', wrap: (page: ReactNode) => page },
    {
      tree: 'strict',
      wrap: (page: ReactNode) => <StrictMode>{page}</StrictMode>,
    },
    {
      tree: 'nested',
      wrap: (page: ReactNode) => (
        <Tabs tabs={[{ children: page, header: 'Outer', key: 'outer' }]} />
      ),
    },
  ])(
    'asks before a link, the back button and an unload, in a $tree tree',
    async ({ wrap }) => {
      const { router } = renderPage(wrap(<TwoTabs first={<EditForm />} />));
      type({ value: 'Grace' });
      openTab('Second');

      expect(isUnloadStopped()).toBe(true);

      leave();
      await answer('Keep Editing');

      expect(listInputs()[0]?.value).toBe('Grace');

      act(() => {
        void router.navigate(-1);
      });
      await answer('Discard Changes');

      expect(await screen.findByText('Before page')).toBeDefined();
      expect(isUnloadStopped()).toBe(false);
    },
  );

  it('asks when the tabs around its own are the ones that closed', async () => {
    renderPage(
      <TwoTabs
        first={
          <Tabs
            tabs={[{ children: <EditForm />, header: 'Inner', key: 'inner' }]}
          />
        }
      />,
    );
    type({ value: 'Grace' });
    openTab('Second');
    leave();
    await answer('Keep Editing');

    expect(screen.queryByText('Away page')).toBeNull();
  });

  it('asks nothing once the changes are put back or are the starting point', async () => {
    const ref = createRef<FormHandle<Values>>();
    renderPage(<TwoTabs first={<EditForm ref={ref} />} />);
    type({ value: 'Grace' });
    openTab('Second');
    openTab('First');
    type({ value: 'Ada' });
    openTab('Second');

    expect(isUnloadStopped()).toBe(false);

    openTab('First');
    type({ value: 'Grace' });
    openTab('Second');

    expect(isUnloadStopped()).toBe(true);

    openTab('First');
    act(() => {
      ref.current?.reset({ name: 'Grace' });
    });
    openTab('Second');

    expect(isUnloadStopped()).toBe(false);

    leave();

    expect(await screen.findByText('Away page')).toBeDefined();
  });

  it('asks one question for two forms', async () => {
    renderPage(<TwoTabs first={<EditForm />} second={<EditForm />} />);
    type({ value: 'Grace' });
    openTab('Second');
    type({ index: 1, value: 'Joan' });
    leave();
    await answer('Discard Changes');

    expect(await screen.findByText('Away page')).toBeDefined();
  });

  it('still asks for a closed tab once the open form is as it was', async () => {
    renderPage(<TwoTabs first={<EditForm />} second={<EditForm />} />);
    type({ value: 'Grace' });
    openTab('Second');
    type({ index: 1, value: 'Joan' });
    type({ index: 1, value: 'Ada' });
    leave();
    await answer('Keep Editing');

    expect(isUnloadStopped()).toBe(true);
  });

  it('does not ask again after a confirmed Cancel of the open form', async () => {
    renderPage(<TwoTabs first={<EditForm />} second={<EditForm />} />);
    type({ value: 'Grace' });
    openTab('Second');
    type({ index: 1, value: 'Joan' });
    const cancels = screen.getAllByText('Cancel');
    const cancel = cancels.at(-1);
    if (cancel) fireEvent.click(cancel);
    await answer('Discard Changes');

    expect(await screen.findByText('List page')).toBeDefined();
  });

  it('stops listening for an unload when an edited form is removed from an open tab', async () => {
    const removeListener = vi.spyOn(globalThis, 'removeEventListener');
    renderPage(<RemovableForm />);
    type({ value: 'Grace' });
    removeListener.mockClear();
    fireEvent.click(screen.getByText('Remove'));

    await waitFor(() => {
      expect(removeListener).toHaveBeenCalledWith(
        'beforeunload',
        expect.any(Function),
      );
    });
    removeListener.mockRestore();
  });

  it.each([
    { isTabOpen: true, when: 'is open' },
    { isTabOpen: false, when: 'is closed' },
  ])(
    'asks nothing about a form that is gone, removed while its tab $when',
    async ({ isTabOpen }) => {
      renderPage(<RemovableForm />);
      type({ value: 'Grace' });
      if (!isTabOpen) openTab('Second');
      fireEvent.click(screen.getByText('Remove'));
      await waitFor(() => {
        expect(listInputs()).toHaveLength(0);
      });

      expect(isUnloadStopped()).toBe(false);

      leave();

      expect(await screen.findByText('Away page')).toBeDefined();
    },
  );
});
