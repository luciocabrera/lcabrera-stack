import { describe, expect, it } from 'vite-plus/test';

import type { AgendaEvent } from '#ui/components/Agenda/Agenda.types';

import { getAgendaEventParts } from './getAgendaEventParts.util';

type EventArgs = Pick<AgendaEvent, 'groupId' | 'id' | 'start'>;

const event = ({ groupId, id, start }: EventArgs): AgendaEvent => ({
  end: '2026-12-07T18:00:00+01:00',
  groupId,
  id,
  kind: 'booking',
  label: id,
  resourceId: 'ana',
  start,
});

describe('getAgendaEventParts', () => {
  it('numbers the events of a group by the instant they start, in the order given when they start together', () => {
    const parts = getAgendaEventParts([
      event({ groupId: 'a', id: 'last', start: '2026-12-07T10:00:00+01:00' }),
      event({ groupId: 'b', id: 'left', start: '2026-12-07T09:00:00+01:00' }),
      event({ groupId: 'a', id: 'first', start: '2026-12-07T08:30:00Z' }),
      event({
        groupId: 'b',
        id: 'right',
        start: new Date('2026-12-07T08:00:00Z'),
      }),
    ]);

    expect(Object.fromEntries(parts)).toEqual({
      first: { groupId: 'a', number: 1, total: 2 },
      last: { groupId: 'a', number: 2, total: 2 },
      left: { groupId: 'b', number: 1, total: 2 },
      right: { groupId: 'b', number: 2, total: 2 },
    });
  });

  it('leaves out an event without a group and one alone in its group', () => {
    expect(
      getAgendaEventParts([
        event({ id: 'x', start: '2026-12-07T09:00:00+01:00' }),
        event({ id: 'y', start: '2026-12-07T09:00:00+01:00' }),
        event({ groupId: 'z', id: 'z', start: '2026-12-07T09:00:00+01:00' }),
      ]).size,
    ).toBe(0);
  });
});
