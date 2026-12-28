import { use } from 'react';

import { AgendaGroupContext } from './AgendaGroupContext.context';

export const useAgendaGroupContextValue = () => {
  const context = use(AgendaGroupContext);

  if (context === undefined) {
    throw new Error(
      'useAgendaGroupContextValue must be used within AgendaGrid',
    );
  }

  return context;
};
