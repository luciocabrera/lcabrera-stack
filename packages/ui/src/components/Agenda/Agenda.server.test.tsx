// @vitest-environment node

import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { Agenda } from '#ui/components/Agenda';

const NARROW_SPACES = /[\u{2009}\u{202F}]/u;

describe('Agenda on the server', () => {
  it('renders every free slot as a link where no window exists', () => {
    expect(typeof globalThis.window).toBe('undefined');

    const html = renderToString(
      <MemoryRouter>
        <Agenda
          date='2026-12-07'
          endHour={10}
          getSlotHref={({ date, resource, time }) =>
            `/book/${resource.id}/${date}/${time}`
          }
          label='Bookings'
          resources={[
            { id: 'ana', label: 'Ana' },
            { id: 'ben', label: 'Ben' },
          ]}
          startHour={9}
          timeZone='Europe/Amsterdam'
          view='day'
        />
      </MemoryRouter>,
    );

    expect(html).toContain('role="grid"');
    expect(html.match(/<a /gu)).toHaveLength(8);
    expect(html).toContain('href="/book/ben/2026-12-07/09:15"');
  });

  it('writes its date and time ranges with the spaces a browser writes', () => {
    const html = renderToString(
      <MemoryRouter>
        <Agenda
          date='2026-12-07'
          events={[
            {
              end: '2026-12-07T09:00:00Z',
              id: 'visit',
              kind: 'booking',
              label: 'Visit',
              resourceId: 'ana',
              start: '2026-12-07T08:00:00Z',
            },
          ]}
          getDateHref={(date) => `/agenda/${date}`}
          label='Bookings'
          resources={[{ id: 'ana', label: 'Ana' }]}
          timeZone='Europe/Amsterdam'
          view='week'
        />
      </MemoryRouter>,
    );

    expect(html).toContain('December 7 – 13, 2026');
    expect(html).toContain('9:00 – 10:00 AM');
    expect(html).not.toMatch(NARROW_SPACES);
  });
});
