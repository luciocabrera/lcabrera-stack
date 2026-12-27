import type { ActivityListEntry } from '@lcabrera/ui/components/ActivityList';

import { Button } from '@lcabrera/ui/components/Button';
import { StatusBadge } from '@lcabrera/ui/components/StatusBadge';

export const ACTIVITY_ENTRIES: readonly ActivityListEntry[] = [
  {
    action: (
      <Button size='sm' type='button' variant='outline'>
        Go back to this version
      </Button>
    ),
    actor: 'Robin',
    at: '2027-01-02T10:00:00Z',
    badge: <StatusBadge label='Changed' tone='info' />,
    changes: [
      { id: 'city', label: 'City', newValue: 'Oslo', oldValue: 'Rome' },
      { id: 'phone', label: 'Phone', newValue: '555 0100' },
      {
        id: 'notes',
        label: 'Notes',
        newValue: `Ring twice.\nLeave parcels at the back.\n${'long'.repeat(20)}`,
        oldValue: 'Ring once.',
      },
      { id: 'key', label: 'API key', note: 'Changed. The value is not shown.' },
    ],
    id: 'changed',
    summary: 'Edited the profile',
  },
  {
    actor: 'Sam',
    at: '2027-01-01T09:30:00Z',
    badge: <StatusBadge label='Added' tone='success' />,
    changes: Array.from({ length: 12 }, (_, index) => ({
      id: `field-${index + 1}`,
      label: `Field ${index + 1}`,
      value: `Value ${index + 1}`,
    })),
    id: 'added',
    summary: 'Added the profile',
  },
];
