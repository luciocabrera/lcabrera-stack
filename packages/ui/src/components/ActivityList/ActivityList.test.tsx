// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type { ActivityListChange, ActivityListEntry } from '.';

import { ActivityList } from '.';
import { activityListChangeStyles } from './ActivityListChange/ActivityListChange.stylex';
import { activityListValueStyles } from './ActivityListValue/ActivityListValue.stylex';

const overrideStyles = stylex.create({
  narrow: { maxWidth: '20rem' },
});

const formatDateTime = (at: string) => `at ${at}`;

const createEntry = (
  overrides: Partial<ActivityListEntry> = {},
): ActivityListEntry => ({
  actor: 'Robin',
  at: '2027-01-02T10:00:00Z',
  id: 'entry-1',
  summary: 'Edited the profile',
  ...overrides,
});

const createChanges = (count: number): readonly ActivityListChange[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `field-${index + 1}`,
    label: `Field ${index + 1}`,
    value: `Value ${index + 1}`,
  }));

const renderEntry = (overrides: Partial<ActivityListEntry> = {}) =>
  render(
    <ActivityList
      entries={[createEntry(overrides)]}
      formatDateTime={formatDateTime}
    />,
  );

const getRow = (label: string) => screen.getByText(label).parentElement;

const isRowHidden = (label: string) =>
  hasStylexStyle({
    element: getRow(label) as Element,
    style: activityListChangeStyles.hidden,
  });

afterEach(cleanup);

describe('ActivityList', () => {
  it('draws the entries in the order given, with who, when and what', () => {
    render(
      <ActivityList
        aria-label='History'
        entries={[
          createEntry({ actor: 'Sam', id: 'b', summary: 'Second' }),
          createEntry({ id: 'a', summary: 'First' }),
        ]}
        formatDateTime={formatDateTime}
      />,
    );

    const items = within(
      screen.getByRole('list', { name: 'History' }),
    ).getAllByRole('listitem');

    expect(items.map((item) => item.textContent)).toEqual([
      'SecondSam · at 2027-01-02T10:00:00Z',
      'FirstRobin · at 2027-01-02T10:00:00Z',
    ]);
    expect(items[0]?.querySelector('time')?.dateTime).toBe(
      '2027-01-02T10:00:00Z',
    );
    expect(items[0]?.querySelector('dl')).toBeNull();
    expect(items[0]?.children).toHaveLength(2);
  });

  it('draws the badge and the action of an entry', () => {
    renderEntry({
      action: <button type='button'>Restore</button>,
      badge: <em>Changed</em>,
    });

    const item = screen.getByRole('listitem');

    expect(within(item).getByRole('button', { name: 'Restore' })).toBeTruthy();
    expect(within(item).getByText('Changed').tagName).toBe('EM');
  });

  it('draws an old and a new value, each named for a screen reader', () => {
    renderEntry({
      changes: [
        { id: 'city', label: 'City', newValue: 'Oslo', oldValue: 'Rome' },
      ],
    });

    expect(getRow('City')?.querySelector('dd')?.textContent).toBe(
      'Old value: Rome→New value: Oslo',
    );
    expect(screen.getByText('→').getAttribute('aria-hidden')).toBe('true');
    expect(
      hasStylexStyle({
        element: screen.getByText('Rome'),
        style: activityListValueStyles.replaced,
      }),
    ).toBe(true);
    expect(
      hasStylexStyle({
        element: screen.getByText('Oslo'),
        style: activityListValueStyles.replaced,
      }),
    ).toBe(false);
  });

  it.each([
    { name: 'undefined', value: undefined },
    { name: 'null', value: null },
    { name: 'an empty string', value: '' },
  ])('reads $name as an empty value', ({ value }) => {
    renderEntry({
      changes: [
        { id: 'city', label: 'City', newValue: 'Oslo', oldValue: value },
      ],
    });

    expect(getRow('City')?.querySelector('dd')?.textContent).toBe(
      'Old value: —Empty→New value: Oslo',
    );
    expect(screen.getByText('—').getAttribute('aria-hidden')).toBe('true');
  });

  it('draws zero as a value', () => {
    renderEntry({ changes: [{ id: 'n', label: 'Count', value: 0 }] });

    expect(getRow('Count')?.querySelector('dd')?.textContent).toBe('0');
  });

  it('draws one value, or a note, with no arrow', () => {
    renderEntry({
      changes: [
        { id: 'name', label: 'Name', value: 'First line\nSecond line' },
        { id: 'key', label: 'Key', note: 'Changed, not shown' },
      ],
    });

    expect(getRow('Name')?.querySelector('dd')?.textContent).toBe(
      'First line\nSecond line',
    );
    expect(
      hasStylexStyle({
        element: screen.getByText(/First line/),
        style: activityListValueStyles.value,
      }),
    ).toBe(true);
    expect(getRow('Key')?.querySelector('dd')?.textContent).toBe(
      'Changed, not shown',
    );
    expect(screen.queryByText('→')).toBeNull();
  });

  it.each([1, 6])('shows %i changes with no button', (count) => {
    renderEntry({ changes: createChanges(count) });

    expect(isRowHidden(`Field ${count}`)).toBe(false);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('folds a long list after five changes, and unfolds and folds it again', () => {
    renderEntry({ changes: createChanges(7) });

    const button = screen.getByRole('button', { name: 'Show 2 more' });

    expect(isRowHidden('Field 5')).toBe(false);
    expect(isRowHidden('Field 6')).toBe(true);
    expect(isRowHidden('Field 7')).toBe(true);
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe(
      document.querySelector('dl')?.id,
    );
    expect(button.getAttribute('type')).toBe('button');

    fireEvent.click(button);

    expect(isRowHidden('Field 7')).toBe(false);
    expect(button.textContent).toBe('Show fewer');
    expect(button.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(button);

    expect(isRowHidden('Field 6')).toBe(true);
  });

  it('keeps the folded changes in the server markup', () => {
    const tree = (
      <ActivityList
        entries={[createEntry({ changes: createChanges(7) })]}
        formatDateTime={formatDateTime}
      />
    );

    expect(renderToString(tree)).toContain('Value 7');
  });

  it('draws a text in place of an empty list', () => {
    const { rerender } = render(
      <ActivityList entries={[]} formatDateTime={formatDateTime} />,
    );

    expect(screen.getByText('No activity yet')).toBeTruthy();
    expect(screen.queryByRole('list')).toBeNull();

    rerender(
      <ActivityList
        emptyText='Nothing changed'
        entries={[]}
        formatDateTime={formatDateTime}
      />,
    );

    expect(screen.getByText('Nothing changed')).toBeTruthy();
  });

  it('takes its texts from the translations', () => {
    render(
      <TranslationsProvider
        translations={{ activity: { showMore: (count) => `Nog ${count}` } }}
      >
        <ActivityList
          entries={[createEntry({ changes: createChanges(8) })]}
          formatDateTime={formatDateTime}
        />
      </TranslationsProvider>,
    );

    expect(screen.getByRole('button', { name: 'Nog 3' })).toBeTruthy();
  });

  it('applies customStylex to the list', () => {
    render(
      <ActivityList
        customStylex={overrideStyles.narrow}
        entries={[createEntry()]}
        formatDateTime={formatDateTime}
      />,
    );

    expect(
      hasStylexStyle({
        element: screen.getByRole('list'),
        style: overrideStyles.narrow,
      }),
    ).toBe(true);
  });
});
