// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { TranslationsProvider } from '#ui/contexts/TranslationsContext';

import { ColumnOrderItemContent } from './ColumnOrderItemContent.component';

vi.mock('../../ColumnOrderSectionContext/actions', () => ({
  useToggleColumnPin: () => vi.fn(),
  useToggleColumnVisibility: () => vi.fn(),
}));

afterEach(cleanup);

const renderItem = (label: string) => (
  <ColumnOrderItemContent
    columnKey={label.toLowerCase()}
    isGroupKey={false}
    isPinned={false}
    isStatic={false}
    isVisible
    key={label}
    label={label}
  />
);

const labelledByText = (element: HTMLElement) =>
  (element.getAttribute('aria-labelledby') ?? '')
    .split(' ')
    .map((id) => document.getElementById(id)?.textContent)
    .join(' ');

const expectSwitches = (names: readonly string[]) => {
  for (const name of names) {
    expect(labelledByText(screen.getByRole('switch', { name }))).toBe(name);
  }
};

describe('ColumnOrderItemContent', () => {
  it('names each switch by its action followed by its column', () => {
    render(renderItem('Status'));

    expectSwitches(['Pin Status', 'Show Status']);
    expect(screen.getByText('Pin').tagName).toBe('LABEL');
    expect(screen.getByText('Show').tagName).toBe('LABEL');
  });

  it('gives two columns switches with different names', () => {
    render(
      <>
        {renderItem('Status')}
        {renderItem('Region')}
      </>,
    );

    expectSwitches(['Pin Status', 'Show Status', 'Pin Region', 'Show Region']);
  });

  it('keeps an overridden action wording in the name', () => {
    render(
      <TranslationsProvider
        translations={{
          tableSettings: { pinColumn: 'Fix', showColumn: 'Display' },
        }}
      >
        {renderItem('Status')}
      </TranslationsProvider>,
    );

    expectSwitches(['Fix Status', 'Display Status']);
  });
});
