// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createContext, use, useState } from 'react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { FieldNode, FormFooterAction, FormProps } from './Form.types';

import { Form } from './Form.component';

type Values = { readonly title: string };

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'title', label: 'Title', type: 'text' },
];

const action = vi.fn(() => ({ ok: true }));
const onPreview = vi.fn<FormFooterAction<Values>['onClick']>();

const PREVIEW: FormFooterAction<Values> = {
  label: 'Preview',
  onClick: onPreview,
};

const FormPropsContext = createContext<Partial<FormProps<Values>>>({});

const Page = () => (
  <Form<Values>
    fields={FIELDS}
    initialValues={{ title: 'Draft' }}
    mode='create'
    {...use(FormPropsContext)}
  />
);

const Stub = createRoutesStub([{ action, Component: Page, path: '/' }]);

const renderForm = (props: Partial<FormProps<Values>>) =>
  render(
    <FormPropsContext value={props}>
      <Stub />
    </FormPropsContext>,
  );

const ChangingForm = () => {
  const [isPublished, setIsPublished] = useState(false);

  return (
    <>
      <Form<Values>
        fields={FIELDS}
        footerActions={[
          { ...PREVIEW, label: isPublished ? 'View' : 'Preview' },
        ]}
        hasSubmit={isPublished}
        mode='create'
      />
      <button
        onClick={() => {
          setIsPublished(true);
        }}
        type='button'
      >
        Publish
      </button>
    </>
  );
};

const ChangingStub = createRoutesStub([{ Component: ChangingForm, path: '/' }]);

const getButtonNames = () =>
  screen.getAllByRole('button').map((button) => button.textContent);

const flush = () =>
  act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  });

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('Form footerActions', () => {
  it('are drawn after Submit and Cancel, as plain buttons', () => {
    renderForm({
      cancelTo: '/',
      footerActions: [PREVIEW],
      submitLabel: 'Save',
    });

    expect(getButtonNames()).toEqual(['Save', 'Cancel', 'Preview']);
    expect(
      screen.getByRole('button', { name: 'Preview' }).getAttribute('type'),
    ).toBe('button');
  });

  it('are called with the values at the click, and send nothing', async () => {
    renderForm({ footerActions: [PREVIEW] });

    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), {
      target: { value: 'Final' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));
    await flush();

    expect(onPreview).toHaveBeenCalledExactlyOnceWith({
      values: { title: 'Final' },
    });
    expect(action).not.toHaveBeenCalled();
  });

  it('look like Cancel unless given a variant, and take isDisabled', () => {
    renderForm({
      cancelTo: '/',
      footerActions: [
        PREVIEW,
        { ...PREVIEW, isDisabled: true, label: 'Publish', variant: 'primary' },
      ],
    });

    const preview = screen.getByRole('button', { name: 'Preview' });
    const publish = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Publish',
    });

    expect(preview.className).toBe(
      screen.getByRole('button', { name: 'Cancel' }).className,
    );
    expect(publish.className).not.toBe(preview.className);
    expect(publish.disabled).toBe(true);
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Preview' })
        .disabled,
    ).toBe(false);
  });

  it('follow a new list after mount', () => {
    render(<ChangingStub />);

    expect(getButtonNames()).toEqual(['Preview', 'Publish']);

    fireEvent.click(screen.getByRole('button', { name: 'Publish' }));

    expect(getButtonNames()).toEqual(['Accept', 'View', 'Publish']);
  });
});

describe('Form hasSubmit={false}', () => {
  it('draws no Submit button', () => {
    renderForm({ footerActions: [PREVIEW], hasSubmit: false });

    expect(getButtonNames()).toEqual(['Preview']);
  });

  it('is never sent', async () => {
    const { container } = renderForm({ hasSubmit: false });

    fireEvent.submit(container.querySelector('form') as HTMLFormElement);
    await flush();

    expect(action).not.toHaveBeenCalled();
  });

  it.each([
    { children: <p>Saved a moment ago</p>, text: 'Saved a moment ago' },
    { children: 0, text: '0' },
  ])('still draws a footer for the children $text', ({ children, text }) => {
    renderForm({ children, hasSubmit: false });

    expect(screen.queryByRole('button')).toBeNull();
    expect(
      screen.getByTestId('action-buttons').parentElement?.textContent,
    ).toBe(text);
  });

  it.each([undefined, null, false, ''])(
    'draws no footer with no Cancel, no actions and %s children',
    (children) => {
      renderForm({ children, hasSubmit: false });

      expect(screen.queryByRole('button')).toBeNull();
      expect(screen.queryByTestId('action-buttons')).toBeNull();
    },
  );
});

describe('Form with a Submit button', () => {
  it('is sent as before', async () => {
    const { container } = renderForm({});

    fireEvent.submit(container.querySelector('form') as HTMLFormElement);
    await flush();

    expect(action).toHaveBeenCalledOnce();
  });
});
