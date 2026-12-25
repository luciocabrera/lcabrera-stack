// @vitest-environment node

import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { Agenda } from '#ui/components/Agenda';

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
});
