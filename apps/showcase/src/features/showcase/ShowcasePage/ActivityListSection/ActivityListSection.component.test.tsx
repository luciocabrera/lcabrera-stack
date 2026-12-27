// @vitest-environment jsdom

import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { ActivityListSection } from './ActivityListSection.component';
import { ACTIVITY_ENTRIES } from './ActivityListSection.constants';

afterEach(cleanup);

const getRows = (item: HTMLElement | undefined) =>
  [...(item?.querySelectorAll(':scope dl > div') ?? [])].map((row) =>
    [...row.children].map((cell) => cell.textContent),
  );

describe('ActivityListSection', () => {
  it('shows each kind of change in an edited entry', () => {
    render(<ActivityListSection />);

    const [edited] = within(
      screen.getByRole('list', { name: 'Activity' }),
    ).getAllByRole('listitem');

    expect(screen.getByRole('heading', { name: 'Activity list' })).toBeTruthy();
    expect(edited?.textContent).toMatch(
      /^Edited the profileChangedRobin · 2 Jan 2027, 10:00/,
    );
    expect(getRows(edited)).toEqual([
      ['City', 'Old value: Rome→New value: Oslo'],
      ['Phone', 'Old value: —Empty→New value: 555 0100'],
      [
        'Notes',
        `Old value: Ring once.→New value: Ring twice.\nLeave parcels at the back.\n${'long'.repeat(20)}`,
      ],
      ['API key', 'Changed. The value is not shown.'],
    ]);
    expect(
      screen
        .getByRole('button', { name: 'Go back to this version' })
        .getAttribute('type'),
    ).toBe('button');
  });

  it('shows an added entry whose changes fold', () => {
    render(<ActivityListSection />);

    const added = screen.getAllByRole('listitem')[1];

    expect(added?.textContent).toMatch(
      /^Added the profileAddedSam · 1 Jan 2027, 09:30/,
    );
    expect(getRows(added)).toEqual(
      Array.from({ length: 12 }, (_, index) => [
        `Field ${index + 1}`,
        `Value ${index + 1}`,
      ]),
    );
    expect(screen.getByRole('button', { name: 'Show 7 more' })).toBeTruthy();
  });

  it('gives every entry and change an id of its own', () => {
    expect(
      ACTIVITY_ENTRIES.map(({ changes, id }) => [
        id,
        changes?.map((change) => change.id),
      ]),
    ).toEqual([
      ['changed', ['city', 'phone', 'notes', 'key']],
      ['added', Array.from({ length: 12 }, (_, index) => `field-${index + 1}`)],
    ]);
  });
});
