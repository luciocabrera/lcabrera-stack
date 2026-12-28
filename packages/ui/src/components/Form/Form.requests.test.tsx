// @vitest-environment jsdom

import type { ReactElement } from 'react';

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createRoutesStub, data, useActionData } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type { FieldErrors, FieldNode, FormSubmission } from './Form.types';

import { Form } from './Form.component';

type ActionResult = {
  readonly errors?: FieldErrors<Values>;
  readonly isSent?: boolean;
  readonly values?: Partial<Values>;
};

type ContactFormProps = {
  readonly submission: FormSubmission;
};

type Values = { readonly message: string };

const CHANGED_TEXT = 'Another message';

const TYPED_TEXT = 'A long message';

const fields: readonly FieldNode<Values>[] = [
  {
    accessor: 'message',
    clientValidation: { required: true },
    label: 'Message',
    type: 'textarea',
  },
];

const submissions = ['navigation', 'fetcher'] as const;

const ContactForm = ({ submission }: ContactFormProps) => {
  const result = useActionData<ActionResult>();

  return result?.isSent ? (
    <p>Thank you</p>
  ) : (
    <Form<Values>
      fields={fields}
      initialValues={result?.values}
      mode='create'
      serverErrors={result?.errors}
      submission={submission}
      submitLabel='Send'
    >
      <input name='topic' type='hidden' value='sales' />
    </Form>
  );
};

const NavigationContactForm = () => <ContactForm submission='navigation' />;
const FetcherContactForm = () => <ContactForm submission='fetcher' />;
const ErrorPage = () => <p>Error page</p>;

const contactForms = {
  fetcher: FetcherContactForm,
  navigation: NavigationContactForm,
};

type SendFormArgs = {
  readonly action: (args: { readonly request: Request }) => unknown;
  readonly loader?: () => unknown;
  readonly submission: FormSubmission;
};

const getMessage = () => screen.getByRole<HTMLTextAreaElement>('textbox');

const getSendButton = () =>
  screen.getByRole<HTMLButtonElement>('button', { name: 'Send' });

const sendForm = async ({ action, loader, submission }: SendFormArgs) => {
  const Stub = createRoutesStub([
    {
      action,
      Component: contactForms[submission],
      ErrorBoundary: ErrorPage,
      HydrateFallback: () => undefined,
      loader,
      path: '/',
    },
  ]);

  render(<Stub />);
  fireEvent.change(await screen.findByRole('textbox'), {
    target: { value: TYPED_TEXT },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
};

const expectFormReadyToSendAgain = async (action: SendFormArgs['action']) => {
  await waitFor(() => {
    expect(action).toHaveBeenCalledTimes(1);
    expect(getSendButton().hasAttribute('aria-disabled')).toBe(false);
  });
  expect(getMessage().value).toBe(TYPED_TEXT);

  fireEvent.click(screen.getByRole('button', { name: 'Send' }));

  await waitFor(() => {
    expect(action).toHaveBeenCalledTimes(2);
  });
  expect(getMessage().value).toBe(TYPED_TEXT);
};

const unmounts: (() => void)[] = [];

const hydrate = async (tree: ReactElement) => {
  const { onRecoverableError, unmount } = await hydrateServerMarkup({
    container: renderServerMarkup(tree),
    tree,
  });
  unmounts.push(unmount);

  return onRecoverableError;
};

afterEach(() => {
  for (const unmount of unmounts.splice(0)) unmount();
  cleanup();
  document.body.replaceChildren();
});

describe.each(submissions)('Form requests with submission %s', (submission) => {
  it('submits the fields and a hidden input passed as children', async () => {
    const received = vi.fn();

    await sendForm({
      action: async ({ request }) => {
        received(Object.fromEntries(await request.formData()));
        return {};
      },
      submission,
    });

    await waitFor(() => {
      expect(received).toHaveBeenCalledWith(
        expect.objectContaining({ message: TYPED_TEXT, topic: 'sales' }),
      );
    });
  });

  it('keeps the typed text when the action returns an error status', async () => {
    const action = vi.fn(() => data({}, { status: 500 }));

    await sendForm({ action, submission });

    await expectFormReadyToSendAgain(action);
  });

  it.each([
    { error: new Error('Failed'), failure: 'throws' },
    {
      error: new TypeError('Failed to fetch'),
      failure: 'cannot reach the server',
    },
  ])('shows the error page when the action $failure', async ({ error }) => {
    await sendForm({
      action: () => {
        throw error;
      },
      submission,
    });

    expect(await screen.findByText('Error page')).toBeDefined();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('keeps the typed text offline when a caught failure is returned with an error status', async () => {
    const action = vi.fn(() => data({}, { status: 503 }));
    const loader = vi
      .fn()
      .mockReturnValueOnce({})
      .mockRejectedValue(new TypeError('Failed to fetch'));

    await sendForm({ action, loader, submission });

    await expectFormReadyToSendAgain(action);
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it('shows the error page offline when a caught failure is returned without a status', async () => {
    const loader = vi
      .fn()
      .mockReturnValueOnce({})
      .mockRejectedValue(new TypeError('Failed to fetch'));

    await sendForm({ action: () => ({}), loader, submission });

    expect(await screen.findByText('Error page')).toBeDefined();
  });

  it('posts every field and the hidden input from the server markup alone', () => {
    const Stub = createRoutesStub([
      { Component: contactForms[submission], path: '/contact' },
    ]);
    const form = renderServerMarkup(
      <Stub initialEntries={['/contact']} />,
    ).querySelector('form');

    getMessage().value = TYPED_TEXT;

    expect(form?.method).toBe('post');
    expect(form?.getAttribute('action')).toBe('/contact');
    expect(form?.noValidate).toBe(true);
    expect(getSendButton().form).toBe(form);
    expect(Object.fromEntries(new FormData(form ?? undefined))).toMatchObject({
      message: TYPED_TEXT,
      topic: 'sales',
    });
  });
});

describe('Form results', () => {
  it('shows the returned field errors and keeps the typed text over returned values', async () => {
    await sendForm({
      action: () =>
        data(
          { errors: { message: 'Too short' }, values: { message: 'Returned' } },
          { status: 400 },
        ),
      submission: 'navigation',
    });

    const alert = await screen.findByRole('alert');

    expect(alert.textContent).toBe('Too short');
    expect(getMessage().value).toBe(TYPED_TEXT);
  });

  it('can be replaced by a message once the action succeeded', async () => {
    await sendForm({
      action: () => ({ isSent: true }),
      submission: 'navigation',
    });

    expect(await screen.findByText('Thank you')).toBeDefined();
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('does not hand a fetcher submission result to useActionData', async () => {
    const action = vi.fn(() => ({ isSent: true }));

    await sendForm({ action, submission: 'fetcher' });

    await expectFormReadyToSendAgain(action);
    expect(screen.queryByText('Thank you')).toBeNull();
  });
});

const FailedPostPage = () => (
  <Form<Values>
    fields={fields}
    initialValues={{ message: TYPED_TEXT }}
    mode='create'
    serverErrors={{ message: 'Too short' }}
  />
);

const EditPage = () => (
  <Form<Values>
    fields={fields}
    initialValues={{ message: TYPED_TEXT }}
    mode='edit'
    submitLabel='Send'
  />
);

describe('Form server markup', () => {
  it('has the server errors and the values the route passes back', () => {
    const Stub = createRoutesStub([{ Component: FailedPostPage, path: '/' }]);
    renderServerMarkup(<Stub />);

    expect(screen.getByRole('alert').textContent).toBe('Too short');
    expect(getMessage().value).toBe(TYPED_TEXT);
  });

  it('can be sent in edit mode, with the typed text', () => {
    const Stub = createRoutesStub([{ Component: EditPage, path: '/' }]);
    renderServerMarkup(<Stub />);
    const button = getSendButton();

    getMessage().value = CHANGED_TEXT;

    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-disabled')).not.toBe('true');
    expect(new FormData(button.form ?? undefined).get('message')).toBe(
      CHANGED_TEXT,
    );
  });

  it('cannot be sent unchanged in edit mode once hydrated', async () => {
    const Stub = createRoutesStub([{ Component: EditPage, path: '/' }]);
    const onRecoverableError = await hydrate(<Stub />);

    expect(getSendButton().disabled).toBe(true);
    expect(onRecoverableError).not.toHaveBeenCalled();

    fireEvent.change(getMessage(), { target: { value: CHANGED_TEXT } });

    expect(getSendButton().disabled).toBe(false);
  });

  it('can be sent unchanged in create mode once hydrated', async () => {
    const Stub = createRoutesStub([
      { Component: NavigationContactForm, path: '/' },
    ]);
    await hydrate(<Stub />);

    expect(getSendButton().disabled).toBe(false);
  });
});
