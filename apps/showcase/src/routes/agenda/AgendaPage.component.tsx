import type { AgendaProps } from '@lcabrera/ui/components/Agenda';

import { Agenda } from '@lcabrera/ui/components/Agenda';
import { Button } from '@lcabrera/ui/components/Button';
import { Title } from '@lcabrera/ui/components/Title';
import * as stylex from '@stylexjs/stylex';
import { useSearchParams } from 'react-router';

import {
  AGENDA_PAGE_DATE,
  AGENDA_PAGE_EVENTS,
  AGENDA_PAGE_RESOURCES,
  AGENDA_PAGE_TIME_ZONE,
} from './AgendaPage.constants';
import { styles } from './AgendaPage.stylex';

const renderDetails: NonNullable<AgendaProps['renderEventDetails']> = (
  event,
  { close },
) => (
  <div {...stylex.props(styles.details)}>
    <p {...stylex.props(styles.label)}>{event.label}</p>
    <Button onClick={close} size='sm' variant='secondary'>
      Close
    </Button>
  </div>
);

export const AgendaPage = () => {
  const [searchParams] = useSearchParams();
  const shown = searchParams.getAll('resource');

  return (
    <div {...stylex.props(styles.page)}>
      <Title level={1} variant='plain'>
        Agenda
      </Title>
      <Agenda
        date={AGENDA_PAGE_DATE}
        events={AGENDA_PAGE_EVENTS}
        label='Bookings'
        renderEventDetails={renderDetails}
        resources={
          searchParams.has('resource')
            ? AGENDA_PAGE_RESOURCES.filter(({ id }) => shown.includes(id))
            : AGENDA_PAGE_RESOURCES
        }
        timeZone={AGENDA_PAGE_TIME_ZONE}
        today={AGENDA_PAGE_DATE}
        view={searchParams.get('view') === 'day' ? 'day' : 'week'}
      />
    </div>
  );
};
