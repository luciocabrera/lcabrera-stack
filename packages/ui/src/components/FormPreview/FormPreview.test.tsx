// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { FormPreviewProps } from '#ui/components/FormPreview';

import { buttonStyles } from '#ui/components/Button/Button.stylex';
import { FormPreview } from '#ui/components/FormPreview';
import { styles as infoBoxStyles } from '#ui/components/InfoBox/InfoBox.stylex';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { mockDialogElement } from '#ui/utils/tests/mockDialogElement.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

type Language = 'en' | 'nl';

type Page = 'about' | 'contact' | 'home';

type Props = FormPreviewProps<Page, Language>;

type ReadDeclarationArgs = {
  readonly condition?: string;
  readonly element: Element;
  readonly property: string;
};

type RenderArgs = {
  readonly action?: () => Promise<unknown>;
  readonly props?: Partial<Props>;
  readonly translations?: { readonly title: string };
};

const STYLE_MODULES = [
  'design-system/tokens/commons.stylex.ts',
  'components/FormPreview/FormPreview.stylex.ts',
] as const;

const STYLE_SOURCES = import.meta.glob<string>(
  [
    '/src/design-system/tokens/commons.stylex.ts',
    '/src/components/FormPreview/FormPreview.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules(
  STYLE_MODULES.map((path) => ({
    path,
    source: STYLE_SOURCES[`/src/${path}`] ?? '',
  })),
);

const readDeclaration = ({
  condition,
  element,
  property,
}: ReadDeclarationArgs) =>
  readStylexDeclaration({
    className: element.getAttribute('class') ?? undefined,
    condition,
    property,
    rules,
  });

const customStyles = stylex.create({
  wide: { width: '75rem' },
});

const dialogMocksRef = { current: { restore: () => {} } };
const submitRef = {
  current: vi.spyOn(HTMLFormElement.prototype, 'submit'),
};

const toFormData = (entries: readonly (readonly [string, File | string])[]) => {
  const formData = new FormData();

  for (const [name, value] of entries) formData.append(name, value);

  return formData;
};

const sampleFormData = () =>
  toFormData([
    ['heading', 'Welcome'],
    ['tag', 'one'],
    ['tag', 'two'],
    ['body', 'Line one\nLine two'],
  ]);

const getPath = ({ language, page }: Parameters<Props['getPath']>[0]) =>
  `/${[language, 'preview', page].filter(Boolean).join('/')}`;

const defaultProps: Props = {
  formData: sampleFormData(),
  getPath,
  languages: [
    { label: 'English', value: 'en' },
    { label: 'Dutch', value: 'nl' },
  ],
  onClose: () => {},
  pages: [
    { label: 'Home', value: 'home' },
    { label: 'About', value: 'about' },
  ],
  saveChoices: [
    { label: 'Save draft', overrides: { status: 'draft' } },
    { label: 'Publish', overrides: { heading: 'Final', status: 'published' } },
  ],
  screens: [
    { label: 'Phone', value: 'phone', width: 390 },
    { label: 'Desktop', value: 'desktop', width: 1280 },
  ],
};

const renderPreview = ({
  action = () => Promise.resolve({}),
  props = {},
  translations,
}: RenderArgs = {}) => {
  const preview = <FormPreview<Page, Language> {...defaultProps} {...props} />;
  const router = createMemoryRouter(
    [
      {
        action,
        element:
          translations === undefined ? (
            preview
          ) : (
            <TranslationsProvider translations={{ formPreview: translations }}>
              {preview}
            </TranslationsProvider>
          ),
        path: '/edit',
      },
    ],
    { initialEntries: ['/edit'] },
  );

  render(<RouterProvider router={router} />);

  return router;
};

const postedForms = () =>
  submitRef.current.mock.contexts.map((form) => {
    if (!(form instanceof HTMLFormElement)) throw new TypeError('no form');

    return {
      action: form.getAttribute('action'),
      entries: [...new FormData(form)],
      method: form.getAttribute('method'),
      target: form.getAttribute('target'),
    };
  });

const getFrame = () =>
  screen.getByTitle<HTMLIFrameElement>('Preview of the page');

type ToggleArgs = {
  readonly group: string;
  readonly option: string;
};

const toggle = ({ group, option }: ToggleArgs) => {
  const buttons = screen.getByRole('group', { name: group });
  const button = [...buttons.querySelectorAll('button')].find(
    (element) => element.textContent === option,
  );
  if (button === undefined) throw new TypeError(`no ${option} option`);

  fireEvent.click(button);

  return button;
};

beforeEach(() => {
  dialogMocksRef.current = mockDialogElement();
  submitRef.current = vi
    .spyOn(HTMLFormElement.prototype, 'submit')
    .mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  dialogMocksRef.current.restore();
  vi.restoreAllMocks();
});

describe('FormPreview', () => {
  it('renders no dialog while there is no form data', () => {
    renderPreview({ props: { formData: undefined } });

    expect(document.querySelector('dialog')).toBeNull();
    expect(submitRef.current).not.toHaveBeenCalled();
  });

  it('posts every text field, the page and the language into the named frame', () => {
    const formData = sampleFormData();
    formData.append('photo', new File(['x'], 'photo.png'));
    renderPreview({ props: { formData } });

    expect(screen.getByRole('dialog', { name: 'Preview' })).not.toBeNull();
    expect(getFrame().getAttribute('name')).toBe('form-preview');
    expect(postedForms()).toStrictEqual([
      {
        action: '/en/preview/home',
        entries: [
          ['heading', 'Welcome'],
          ['tag', 'one'],
          ['tag', 'two'],
          ['body', 'Line one\nLine two'],
          ['preview-page', 'home'],
          ['preview-language', 'en'],
        ],
        method: 'post',
        target: 'form-preview',
      },
    ]);
  });

  it('posts again for another page or language, and not for another screen', () => {
    renderPreview();

    toggle({ group: 'Page', option: 'About' });
    toggle({ group: 'Language', option: 'Dutch' });
    toggle({ group: 'Screen', option: 'Desktop' });

    expect(
      postedForms().map(({ action, entries }) => [action, entries.slice(-2)]),
    ).toStrictEqual([
      [
        '/en/preview/home',
        [
          ['preview-page', 'home'],
          ['preview-language', 'en'],
        ],
      ],
      [
        '/en/preview/about',
        [
          ['preview-page', 'about'],
          ['preview-language', 'en'],
        ],
      ],
      [
        '/nl/preview/about',
        [
          ['preview-page', 'about'],
          ['preview-language', 'nl'],
        ],
      ],
    ]);
  });

  it('marks the chosen option of each toggle as pressed', () => {
    renderPreview();

    const about = toggle({ group: 'Page', option: 'About' });
    const home = screen.getByRole('button', { name: 'Home' });

    expect(about.getAttribute('aria-pressed')).toBe('true');
    expect(home.getAttribute('aria-pressed')).toBe('false');
    expect(
      hasStylexStyle({ element: about, style: buttonStyles.variant.primary }),
    ).toBe(true);
    expect(
      hasStylexStyle({ element: home, style: buttonStyles.variant.outline }),
    ).toBe(true);
  });

  it('names every toggle option by its label, sized to it and never collapsed', () => {
    renderPreview();

    const options = ['Home', 'About', 'English', 'Dutch', 'Phone', 'Desktop'];

    expect(
      options.map((name) => {
        const button = screen.getByRole('button', { name });
        const label = screen.getByText(name, { selector: 'button > span' });

        return [
          name,
          readDeclaration({ element: button, property: 'width' }),
          readDeclaration({ element: button, property: 'container-type' }),
          readDeclaration({
            condition: '@container (max-width: 60px)',
            element: label,
            property: 'display',
          }),
        ];
      }),
    ).toStrictEqual(
      options.map((name) => [name, 'auto', undefined, undefined]),
    );
  });

  it('sizes the frame to the chosen screen width', () => {
    renderPreview();

    expect(getFrame().getAttribute('style')).toContain('390px');

    toggle({ group: 'Screen', option: 'Desktop' });

    expect(getFrame().getAttribute('style')).toContain('1280px');
  });

  it('leaves the frame at the dialog width without screens', () => {
    renderPreview({ props: { screens: [] } });

    expect(getFrame().getAttribute('style')).toBeNull();
    expect(screen.queryByRole('group', { name: 'Screen' })).toBeNull();
  });

  it('shows no toggle with a single option, and no language without languages', () => {
    renderPreview({
      props: {
        languages: [],
        pages: [{ label: 'Home', value: 'home' }],
        screens: [{ label: 'Phone', value: 'phone', width: 390 }],
      },
    });

    expect(screen.queryByRole('group')).toBeNull();
    expect(getFrame().getAttribute('style')).toContain('390px');
    expect(postedForms()[0]?.action).toBe('/preview/home');
    expect(postedForms()[0]?.entries.at(-1)).toStrictEqual([
      'preview-page',
      'home',
    ]);
  });

  it('shows the page toggle with three pages', () => {
    renderPreview({
      props: {
        pages: [
          { label: 'Home', value: 'home' },
          { label: 'About', value: 'about' },
          { label: 'Contact', value: 'contact' },
        ],
      },
    });

    expect(
      screen.getByRole('group', { name: 'Page' }).querySelectorAll('button'),
    ).toHaveLength(3);
  });

  it('shows one language without a toggle and still posts it', () => {
    renderPreview({ props: { languages: [{ label: 'Dutch', value: 'nl' }] } });

    expect(screen.queryByRole('group', { name: 'Language' })).toBeNull();
    expect(postedForms()[0]?.entries.at(-1)).toStrictEqual([
      'preview-language',
      'nl',
    ]);
  });

  it('takes the frame name and the field names from props', () => {
    renderPreview({
      props: {
        frameName: 'draft-frame',
        languageFieldName: 'lang',
        pageFieldName: 'screen-page',
      },
    });

    expect(getFrame().getAttribute('name')).toBe('draft-frame');
    expect(postedForms()[0]?.target).toBe('draft-frame');
    expect(postedForms()[0]?.entries.slice(-2)).toStrictEqual([
      ['screen-page', 'home'],
      ['lang', 'en'],
    ]);
  });

  it('lists the errors in a warning box instead of the frame, and posts nothing', () => {
    renderPreview({
      props: { errors: ['Heading is required.', 'Body is too long.'] },
    });

    const alert = screen.getByRole('alert');

    expect(alert.textContent).toBe(
      'Fix these before the page can be shown:Heading is required.Body is too long.',
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(
      hasStylexStyle({ element: alert, style: infoBoxStyles.tone.warning }),
    ).toBe(true);
    expect(screen.queryByTitle('Preview of the page')).toBeNull();
    expect(screen.queryByRole('group')).toBeNull();
    expect(submitRef.current).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Publish' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Keep editing' })).not.toBeNull();
  });

  it('renders the errors through renderErrors when it is given', () => {
    renderPreview({
      props: {
        errors: ['Heading is required.'],
        renderErrors: (errors) => <p>{errors.join(' / ')}</p>,
      },
    });

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText('Heading is required.').tagName).toBe('P');
    expect(submitRef.current).not.toHaveBeenCalled();
  });

  it('submits the form with each choice overrides, the last one as the primary button', async () => {
    const pending = Promise.withResolvers<unknown>();
    const router = renderPreview({ action: () => pending.promise });
    const draft = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Save draft',
    });
    const publish = screen.getByRole<HTMLButtonElement>('button', {
      name: 'Publish',
    });

    expect(
      hasStylexStyle({ element: draft, style: buttonStyles.variant.outline }),
    ).toBe(true);
    expect(
      hasStylexStyle({ element: publish, style: buttonStyles.variant.primary }),
    ).toBe(true);

    await act(async () => {
      fireEvent.click(publish);
      await Promise.resolve();
    });

    const { navigation } = router.state;

    expect(navigation.formMethod).toBe('POST');
    expect(navigation.formAction).toBe('/edit');
    expect(navigation.formEncType).toBe('multipart/form-data');
    expect([...(navigation.formData ?? [])]).toStrictEqual([
      ['heading', 'Final'],
      ['tag', 'one'],
      ['tag', 'two'],
      ['body', 'Line one\nLine two'],
      ['status', 'published'],
    ]);
    expect(draft.disabled).toBe(true);
    expect(publish.disabled).toBe(true);
    expect(
      screen.getByRole<HTMLButtonElement>('button', { name: 'Keep editing' })
        .disabled,
    ).toBe(false);

    await act(async () => {
      pending.resolve({});
      await pending.promise;
    });

    expect(router.state.navigation.state).toBe('idle');
    expect(draft.disabled).toBe(false);
  });

  it('sends the draft choice overrides on top of the form values', async () => {
    const pending = Promise.withResolvers<unknown>();
    const router = renderPreview({ action: () => pending.promise });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
      await Promise.resolve();
    });

    expect(router.state.navigation.formData?.get('heading')).toBe('Welcome');
    expect(router.state.navigation.formData?.get('status')).toBe('draft');

    await act(async () => {
      pending.resolve({});
      await pending.promise;
    });
  });

  it('saves to the given action', async () => {
    const pending = Promise.withResolvers<unknown>();
    const router = createMemoryRouter(
      [
        {
          element: (
            <FormPreview<Page, Language> {...defaultProps} action='/save' />
          ),
          path: '/edit',
        },
        { action: () => pending.promise, element: <p>saved</p>, path: '/save' },
      ],
      { initialEntries: ['/edit'] },
    );
    render(<RouterProvider router={router} />);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Publish' }));
      await Promise.resolve();
    });

    expect(router.state.navigation.formAction).toBe('/save');

    await act(async () => {
      pending.resolve({});
      await pending.promise;
    });
  });

  it('offers one save choice from the translations by default', () => {
    renderPreview({ props: { saveChoices: undefined } });

    const save = screen.getByRole('button', { name: 'Save' });

    expect(
      hasStylexStyle({ element: save, style: buttonStyles.variant.primary }),
    ).toBe(true);
  });

  it('keeps the dialog open after a save unless shouldCloseOnSave is on', async () => {
    const onClose = vi.fn();
    renderPreview({ props: { onClose } });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Publish' }));
      await Promise.resolve();
    });

    expect(onClose).not.toHaveBeenCalled();

    cleanup();
    renderPreview({ props: { onClose, shouldCloseOnSave: true } });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Publish' }));
      await Promise.resolve();
    });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes from the keep-editing action', () => {
    const onClose = vi.fn();
    renderPreview({ props: { onClose } });

    const keepEditing = screen.getByRole('button', { name: 'Keep editing' });
    fireEvent.click(keepEditing);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(
      hasStylexStyle({
        element: keepEditing,
        style: buttonStyles.variant.outline,
      }),
    ).toBe(true);
  });

  it('takes its texts from the translations and from the labels prop', () => {
    renderPreview({
      props: {
        labels: {
          frameTitle: 'Unsaved page',
          keepEditing: 'Back',
          language: 'Taal',
          page: 'Pagina',
          screen: 'Scherm',
        },
      },
      translations: { title: 'Voorbeeld' },
    });

    expect(screen.getByRole('dialog', { name: 'Voorbeeld' })).not.toBeNull();
    expect(screen.getByTitle('Unsaved page')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Back' })).not.toBeNull();
    expect(screen.getByRole('group', { name: 'Pagina' })).not.toBeNull();
    expect(screen.getByRole('group', { name: 'Taal' })).not.toBeNull();
    expect(screen.getByRole('group', { name: 'Scherm' })).not.toBeNull();
  });

  it('takes the error intro and the save label from the labels prop', () => {
    renderPreview({
      props: {
        errors: ['Heading is required.'],
        labels: { errors: 'Not yet:' },
      },
    });

    expect(screen.getByRole('alert').textContent).toBe(
      'Not yet:Heading is required.',
    );

    cleanup();
    renderPreview({
      props: { labels: { save: 'Store' }, saveChoices: undefined },
    });

    expect(screen.getByRole('button', { name: 'Store' })).not.toBeNull();
  });

  it('applies customStylex to the dialog', () => {
    renderPreview({ props: { customStylex: customStyles.wide } });

    expect(
      hasStylexStyle({
        element: screen.getByRole('dialog'),
        style: customStyles.wide,
      }),
    ).toBe(true);
  });
});
