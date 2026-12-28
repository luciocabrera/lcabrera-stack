// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import type { VirtualSelectProps } from './VirtualSelect.types';

import { VirtualSelect } from './VirtualSelect.component';

const OPTIONS = [
  {
    avatar: {
      color: '#2f855a',
      sizes: '24px',
      src: '/ana-96.webp',
      srcSet: '/ana-96.webp 96w',
    },
    label: 'Ana Ruiz',
    value: 'ana',
  },
  { avatar: {}, label: 'Ben Mora', value: 'ben' },
  { label: 'Anyone', value: 'any' },
];

const toSelect = (props: Partial<VirtualSelectProps> = {}) => (
  <VirtualSelect
    label='Person'
    mode='single'
    onChange={vi.fn()}
    options={OPTIONS}
    selected={[]}
    {...props}
  />
);

const readAvatar = (element: HTMLElement) => {
  const avatar = [
    ...element.querySelectorAll<HTMLElement>('[aria-hidden="true"]'),
  ].find((hidden) => /^[A-Z]{2}$/u.test(hidden.textContent));
  const picture = avatar?.querySelector('img');

  return {
    initials: avatar?.textContent,
    picture: ['sizes', 'src', 'srcset'].map((name) =>
      picture?.getAttribute(name),
    ),
  };
};

const ANA = {
  initials: 'AR',
  picture: ['24px', '/ana-96.webp', '/ana-96.webp 96w'],
};
const NOTHING = [undefined, undefined, undefined];
const BEN = { initials: 'BM', picture: NOTHING };
const NONE = { initials: undefined, picture: NOTHING };

beforeEach(() => {
  stubResizeObserver();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('the avatar of a VirtualSelect option', () => {
  it.each(['single', 'multi'] as const)(
    'is drawn in the list of a %s select, and the option is still named by its label',
    (mode) => {
      render(toSelect({ isAlwaysOpen: true, mode }));

      expect(
        readAvatar(screen.getByRole('option', { name: 'Ana Ruiz' })),
      ).toEqual(ANA);
      expect(
        readAvatar(screen.getByRole('option', { name: 'Ben Mora' })),
      ).toEqual(BEN);
      expect(
        readAvatar(screen.getByRole('option', { name: 'Anyone' })),
      ).toEqual(NONE);
    },
  );

  it.each([
    { avatar: ANA, name: 'Person Ana Ruiz', selected: ['ana'] },
    { avatar: BEN, name: 'Person Ben Mora', selected: ['ben'] },
    { avatar: NONE, name: 'Person Anyone', selected: ['any'] },
    { avatar: NONE, name: /^Person/u, selected: [] },
  ])(
    'is drawn in the trigger of a single select for $selected',
    ({ avatar, name, selected }) => {
      render(toSelect({ selected }));

      expect(readAvatar(screen.getByRole('button', { name }))).toEqual(avatar);
    },
  );

  it('is in the server markup of the trigger', () => {
    expect(renderToString(toSelect({ selected: ['ana'] }))).toContain(
      '/ana-96.webp',
    );
  });

  it('leaves the tags of a multi select as text', () => {
    render(toSelect({ mode: 'multi', selected: ['ana'] }));

    expect(
      readAvatar(screen.getByRole('button', { name: /^Person/u })),
    ).toEqual(NONE);
  });

  it('follows its option when the search moves the rows', () => {
    const onChange = vi.fn();

    render(toSelect({ isAlwaysOpen: true, onChange }));
    fireEvent.change(screen.getByRole('combobox'), {
      target: { value: 'ben' },
    });

    const list = screen.getByRole('listbox');

    expect(within(list).getAllByRole('option')).toHaveLength(1);
    expect(readAvatar(within(list).getByRole('option'))).toEqual(BEN);

    fireEvent.click(within(list).getByRole('option'));

    expect(onChange).toHaveBeenCalledWith(['ben']);
  });
});
