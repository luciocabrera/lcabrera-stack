// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { EditableTableSection } from './EditableTableSection.component';

class ResizeObserverStub {
  disconnect = vi.fn();
  observe = vi.fn();
  unobserve = vi.fn();
}

const renderSection = () => {
  vi.stubGlobal('ResizeObserver', ResizeObserverStub);
  render(<EditableTableSection />);
};

const readDescriptions = () =>
  screen
    .getAllByRole<HTMLInputElement>('textbox')
    .map((input) => [input.getAttribute('aria-label'), input.value]);

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('EditableTableSection', () => {
  it('draws a labelled text box for each line, beside its column label for the cards', () => {
    renderSection();

    expect(
      screen.getByRole('heading', { name: 'Editable Table' }),
    ).toBeTruthy();
    expect(
      screen.getAllByRole('columnheader').map(({ textContent }) => textContent),
    ).toStrictEqual(['Line', 'Description']);
    expect(screen.getAllByRole('cell').map((cell) => cell.textContent)).toEqual(
      ['Line1', 'Description', 'Line2', 'Description'],
    );
    expect(readDescriptions()).toStrictEqual([
      ['Description of line 1', 'Oak table'],
      ['Description of line 2', 'Desk lamp'],
    ]);
  });

  it('changes only the line that is typed in', () => {
    renderSection();

    fireEvent.change(
      screen.getByRole('textbox', { name: 'Description of line 2' }),
      { target: { value: 'Floor lamp' } },
    );

    expect(readDescriptions()).toStrictEqual([
      ['Description of line 1', 'Oak table'],
      ['Description of line 2', 'Floor lamp'],
    ]);
  });
});
