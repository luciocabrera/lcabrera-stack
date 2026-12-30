// @vitest-environment jsdom

import { cleanup, fireEvent, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode, FormHandle } from '#ui/components/Form/Form.types';

import { Form } from '#ui/components/Form';
import { FormPreview } from '#ui/components/FormPreview';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';
import { renderRouteStub } from '#ui/utils/tests/renderRouteStub.util';

type EditorProps = {
  readonly errors?: readonly string[];
  readonly hasFormRef?: boolean;
  readonly serverErrors?: { readonly title: string };
  readonly title?: string;
};

type Values = {
  readonly notes: string;
  readonly title: string;
};

const FIELDS: readonly FieldNode<Values>[] = [
  {
    tabs: [
      {
        fields: [
          {
            accessor: 'title',
            clientValidation: { required: true },
            label: 'Title',
            type: 'text',
          },
        ],
        label: 'Text',
      },
      {
        fields: [{ accessor: 'notes', label: 'Notes', type: 'text' }],
        label: 'More',
      },
    ],
    type: 'tab',
  },
];

const PAGES = [{ label: 'Page', value: 'page' }] as const;

const dialogMocksRef = { current: { restore: () => {} } };

const Editor = ({
  errors = ['Title is missing'],
  hasFormRef = true,
  serverErrors,
  title = '',
}: EditorProps) => {
  const form = useRef<FormHandle<Values>>(null);
  const [formData, setFormData] = useState<FormData>();

  return (
    <>
      <Form<Values>
        fields={FIELDS}
        initialValues={{ notes: '', title }}
        mode='edit'
        ref={form}
        serverErrors={serverErrors}
      />
      <button onClick={() => setFormData(new FormData())} type='button'>
        Preview
      </button>
      <FormPreview
        errors={errors}
        formData={formData}
        formRef={hasFormRef ? form : undefined}
        getPath={() => '/preview'}
        onClose={() => setFormData(undefined)}
        pages={PAGES}
      />
      <button onClick={() => setFormData(undefined)} type='button'>
        Take the preview away
      </button>
    </>
  );
};

const renderEditor = (props: EditorProps = {}) => {
  renderRouteStub(() => <Editor {...props} />);
};

const click = (name: string) => {
  const button = screen.getByRole('button', { name });

  button.focus();
  fireEvent.click(button);
};

const openPreviewFromSecondTab = () => {
  fireEvent.click(screen.getByRole('tab', { name: 'More' }));
  click('Preview');
};

const isTabOpen = (name: string) =>
  screen.getByRole('tab', { name }).getAttribute('aria-selected') === 'true';

beforeEach(() => {
  dialogMocksRef.current = mockDialogElement();
});

afterEach(() => {
  cleanup();
  dialogMocksRef.current.restore();
});

describe('closing a preview that has errors', () => {
  it.each(['Keep editing', 'Close'])(
    'opens the tab of the first invalid field and focuses it after "%s"',
    (name) => {
      renderEditor();
      openPreviewFromSecondTab();

      expect(isTabOpen('More')).toBe(true);

      click(name);

      const title = screen.getByRole('textbox', { name: /Title/u });

      expect(screen.queryByRole('dialog')).toBeNull();
      expect(isTabOpen('Text')).toBe(true);
      expect(document.activeElement).toBe(title);
      expect(title.getAttribute('aria-invalid')).toBe('true');
    },
  );

  it('focuses a field whose error only the server knows', () => {
    renderEditor({ serverErrors: { title: 'Taken' }, title: 'Ada' });
    openPreviewFromSecondTab();
    click('Keep editing');

    expect(isTabOpen('Text')).toBe(true);
    expect(document.activeElement).toBe(
      screen.getByRole('textbox', { name: /Title/u }),
    );
  });

  it('leaves the open tab alone without a form', () => {
    renderEditor({ hasFormRef: false });
    openPreviewFromSecondTab();
    click('Keep editing');

    expect(isTabOpen('More')).toBe(true);
  });
});

it('leaves the form alone when a preview without errors closes', () => {
  renderEditor({ errors: [] });
  openPreviewFromSecondTab();
  click('Keep editing');

  expect(isTabOpen('More')).toBe(true);
  expect(document.querySelector('[aria-invalid]')).toBeNull();
});

it('leaves the form alone when the page takes a preview with errors away', () => {
  renderEditor();
  openPreviewFromSecondTab();
  click('Take the preview away');

  expect(screen.queryByRole('dialog')).toBeNull();
  expect(isTabOpen('More')).toBe(true);
});
