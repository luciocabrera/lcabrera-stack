// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import type { VirtualSelectMode } from './VirtualSelect.types';

import { VirtualSelect } from './VirtualSelect.component';

type PersonSelectProps = {
  readonly mode?: VirtualSelectMode;
};

const PersonSelect = ({ mode = 'single' }: PersonSelectProps) => {
  const [selected, setSelected] = useState<readonly string[]>([]);

  return (
    <VirtualSelect
      label='Person'
      mode={mode}
      onChange={setSelected}
      options={['Ana', 'Maria']}
      selected={selected}
    />
  );
};

const readTrigger = () => screen.getByRole('button', { name: /^Person/u });

const readList = () => ({
  options: screen
    .getAllByRole('option', { name: /^(?:Ana|Maria)$/u })
    .map(({ textContent }) => textContent),
  search: screen.getByRole<HTMLInputElement>('combobox').value,
});

const search = (value: string) => {
  fireEvent.change(screen.getByRole('combobox'), { target: { value } });
};

beforeEach(() => {
  stubResizeObserver();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('the search of a VirtualSelect', () => {
  it.each([
    {
      close: () => {
        fireEvent.click(screen.getByRole('option', { name: 'Ana' }));
      },
      way: 'choosing',
    },
    {
      close: () => {
        fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Escape' });
      },
      way: 'Escape',
    },
    {
      close: () => {
        fireEvent.mouseDown(document.body);
        fireEvent.pointerDown(document.body);
      },
      way: 'an outside press',
    },
  ])('is empty, with every option, after closing by $way', ({ close }) => {
    render(<PersonSelect />);
    fireEvent.click(readTrigger());
    search('ana');
    expect(readList()).toEqual({ options: ['Ana'], search: 'ana' });

    close();
    expect(screen.queryByRole('listbox')).toBeNull();

    fireEvent.click(readTrigger());
    expect(readList()).toEqual({ options: ['Ana', 'Maria'], search: '' });
  });

  it('stays while a multi select stays open', () => {
    render(<PersonSelect mode='multi' />);
    fireEvent.click(readTrigger());
    search('ana');

    fireEvent.click(screen.getByRole('option', { name: 'Ana' }));

    expect(readList()).toEqual({ options: ['Ana'], search: 'ana' });
  });
});
