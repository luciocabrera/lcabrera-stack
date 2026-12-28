// @vitest-environment jsdom
/** What an edit form shows after a save that comes back to the same page. */

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import {
  createRoutesStub,
  Link,
  redirect,
  Form as RouterForm,
  useActionData,
  useLoaderData,
  useLocation,
  useNavigation,
} from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { FieldNode, FormMode, FormSubmission } from './Form.types';

import { Form } from './Form.component';

type OpenArgs = {
  readonly hasInitialValues?: boolean;
  readonly initial?: string;
  readonly mode?: FormMode;
  readonly save: (args: SaveArgs) => unknown;
  readonly submission?: FormSubmission;
};

type PageProps = Pick<OpenArgs, 'hasInitialValues' | 'submission'> & {
  readonly mode: FormMode;
};

type SaveArgs = {
  readonly code: string;
  readonly store: (code: string) => void;
};

type Values = { readonly code: string; readonly name: string };

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'code', label: 'Code', type: 'text' },
  { accessor: 'name', label: 'Name', type: 'text' },
];

const input = (name: string) =>
  screen.getByRole<HTMLInputElement>('textbox', { name });

type TypeArgs = { readonly field: string; readonly value: string };

const type = ({ field, value }: TypeArgs) => {
  fireEvent.change(input(field), { target: { value } });
};

const send = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
};

const Page = ({ hasInitialValues, mode, submission }: PageProps) => {
  const { code } = useLoaderData<{ readonly code: string }>();
  const failure = useActionData<string>();
  const { search } = useLocation();
  const { state } = useNavigation();

  return (
    <>
      <Link to='/?tab=2'>Second tab</Link>
      <RouterForm method='post'>
        <button name='code' type='submit' value='other'>
          Other form
        </button>
      </RouterForm>
      <p>{`Stored ${code}`}</p>
      <p>{failure}</p>
      <p>{`At ${search}`}</p>
      <p>{`The page is ${state}`}</p>
      <Form<Values>
        fields={FIELDS}
        initialValues={hasInitialValues ? { code, name: 'Ada' } : undefined}
        mode={mode}
        submission={submission}
        submitLabel='Save'
      />
    </>
  );
};

const saveInUpperCase = ({ code, store }: SaveArgs) => {
  store(code.toUpperCase());

  return redirect('/');
};

const open = async ({
  hasInitialValues = true,
  initial = 'OLD',
  mode = 'edit',
  save,
  submission,
}: OpenArgs) => {
  let stored = initial;
  const onSave = vi.fn(save);
  const page = (
    <Page
      hasInitialValues={hasInitialValues}
      mode={mode}
      submission={submission}
    />
  );
  const Stub = createRoutesStub([
    {
      action: async ({ request }) => {
        const form = await request.formData();

        return onSave({
          code: form.get('code') as string,
          store: (code) => {
            stored = code;
          },
        });
      },
      Component: () => page,
      HydrateFallback: () => undefined,
      loader: () => ({ code: stored }),
      path: '/',
    },
  ]);

  render(<Stub />);
  await screen.findByRole('textbox', { name: 'Code' });

  return onSave;
};

const holdSave = () => {
  const { promise, resolve } = Promise.withResolvers<undefined>();

  return {
    held: promise,
    release: async () => {
      await act(async () => {
        resolve(undefined);
        await promise;
      });
    },
  };
};

const expectTypedTextKept = async () => {
  await waitFor(() => {
    expect(isSendable()).toBe(true);
  });
  expect(input('Code').value).toBe('mine');
};

const isSendable = () =>
  !screen
    .getByRole<HTMLButtonElement>('button', { name: 'Save' })
    .matches(':disabled, [aria-disabled="true"]');

afterEach(cleanup);

describe('an edit form after a save that redirects to its own page', () => {
  it.each([undefined, 'fetcher'] as const)(
    'shows what the loader gives, sent by %s',
    async (submission) => {
      await open({ save: saveInUpperCase, submission });
      type({ field: 'Code', value: 'new' });
      send();

      await screen.findByText('Stored NEW');
      await waitFor(() => {
        expect(input('Code').value).toBe('NEW');
      });
      expect(input('Name').value).toBe('Ada');
      expect(isSendable()).toBe(false);
    },
  );

  it('shows it too when the loader gives what the page started with', async () => {
    const onSave = await open({ save: saveInUpperCase });
    type({ field: 'Code', value: 'old' });
    send();

    await waitFor(() => {
      expect(input('Code').value).toBe('OLD');
    });
    expect(onSave).toHaveBeenCalledOnce();
  });

  it('keeps a field edited while the save was on its way', async () => {
    const { held, release } = holdSave();
    await open({
      save: async (args) => {
        await held;

        return saveInUpperCase(args);
      },
    });
    type({ field: 'Code', value: 'new' });
    send();
    type({ field: 'Name', value: 'Grace' });
    await release();

    await waitFor(() => {
      expect(input('Code').value).toBe('NEW');
    });
    expect(input('Name').value).toBe('Grace');
    expect(isSendable()).toBe(true);
  });
});

describe('a form that keeps the typed text', () => {
  it('does so when the save fails, also once the page has changed since', async () => {
    const save = vi
      .fn<OpenArgs['save']>()
      .mockImplementationOnce(({ store }) => {
        store('THEIRS');

        return 'Somebody else saved first';
      })
      .mockImplementation(saveInUpperCase);
    await open({ save });
    type({ field: 'Code', value: 'mine' });
    send();

    await screen.findByText('Somebody else saved first');
    await screen.findByText('Stored THEIRS');
    expect(input('Code').value).toBe('mine');

    fireEvent.click(screen.getByText('Second tab'));
    await waitFor(() => {
      expect(screen.queryByText('Somebody else saved first')).toBeNull();
    });
    expect(input('Code').value).toBe('mine');

    send();
    await screen.findByText('Stored MINE');
    await waitFor(() => {
      expect(input('Code').value).toBe('MINE');
    });
  });

  it('takes the values when a second try works while the first failure still shows', async () => {
    const save = vi
      .fn<OpenArgs['save']>()
      .mockImplementationOnce(() => 'Try again')
      .mockImplementation(saveInUpperCase);
    await open({ save });
    type({ field: 'Code', value: 'mine' });
    send();
    await screen.findByText('Try again');
    send();

    await waitFor(() => {
      expect(input('Code').value).toBe('MINE');
    });
  });

  it.each([undefined, 'fetcher'] as const)(
    'does so when a second try fails the same way and the reader moves on, sent by %s',
    async (submission) => {
      const save = await open({ save: () => 'Try again', submission });
      type({ field: 'Code', value: 'mine' });

      for (const tries of [1, 2]) {
        send();
        await waitFor(() => {
          expect(save).toHaveBeenCalledTimes(tries);
        });
        await waitFor(() => {
          expect(isSendable()).toBe(true);
        });
      }

      fireEvent.click(screen.getByText('Second tab'));
      await screen.findByText('At ?tab=2');

      expect(input('Code').value).toBe('mine');
      expect(isSendable()).toBe(true);
    },
  );

  it('does so when another form saves after a fetcher save failed', async () => {
    const save = vi
      .fn<OpenArgs['save']>()
      .mockImplementationOnce(() => 'Not saved')
      .mockImplementation(saveInUpperCase);
    await open({ save, submission: 'fetcher' });
    type({ field: 'Code', value: 'mine' });
    send();
    await waitFor(() => {
      expect(save).toHaveBeenCalledOnce();
    });
    await expectTypedTextKept();

    fireEvent.click(screen.getByText('Other form'));
    await screen.findByText('Stored OTHER');

    expect(input('Code').value).toBe('mine');
  });

  it('does so when another form saves before a fetcher save fails', async () => {
    const { held, release } = holdSave();
    const save = vi
      .fn<OpenArgs['save']>()
      .mockImplementationOnce(async () => {
        await held;

        return 'Not saved';
      })
      .mockImplementation(saveInUpperCase);
    await open({ save, submission: 'fetcher' });
    type({ field: 'Code', value: 'mine' });
    send();
    fireEvent.click(screen.getByText('Other form'));
    await screen.findByText('Stored OTHER');
    await release();

    await expectTypedTextKept();
  });

  it('does so when the reader moves on the page before a fetcher save fails', async () => {
    const { held, release } = holdSave();
    await open({
      save: async () => {
        await held;

        return 'Not saved';
      },
      submission: 'fetcher',
    });
    type({ field: 'Code', value: 'mine' });
    send();
    fireEvent.click(screen.getByText('Second tab'));
    await screen.findByText('At ?tab=2');
    await release();

    await expectTypedTextKept();
  });

  it('does so when the page is loaded again without a save', async () => {
    await open({ save: saveInUpperCase });
    type({ field: 'Code', value: 'typed' });
    fireEvent.click(screen.getByText('Second tab'));
    await screen.findByText('At ?tab=2');

    expect(input('Code').value).toBe('typed');
  });

  it('does so when the app gives no initialValues to start from', async () => {
    await open({ hasInitialValues: false, save: saveInUpperCase });
    type({ field: 'Code', value: 'new' });
    send();

    await screen.findByText('Stored NEW');
    expect(input('Code').value).toBe('new');
  });

  it('does so in create mode', async () => {
    await open({ mode: 'create', save: saveInUpperCase });
    type({ field: 'Code', value: 'new' });
    send();

    await screen.findByText('Stored NEW');
    expect(input('Code').value).toBe('new');
  });
});
