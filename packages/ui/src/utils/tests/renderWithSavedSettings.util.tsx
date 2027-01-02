import type { ReactNode } from 'react';

import { render } from '@testing-library/react';
import { createRoutesStub } from 'react-router';

import type { TableDefaults } from '#ui/contexts/TableDefaultsContext/TableDefaultsContext.types';
import type { GlobalTableDisplayPreferences } from '#ui/types/globalSettings.types';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { TableDefaultsContext } from '#ui/contexts/TableDefaultsContext/TableDefaultsContext.context';

import { createPersistCookieRoute } from './createPersistCookieRoute.util';

type RenderWithSavedSettingsArgs = {
  readonly content: ReactNode;
  readonly onPersist: (cookie: string) => void;
  readonly tableDefaults: TableDefaults;
  readonly tableDisplay: GlobalTableDisplayPreferences;
};

export const renderWithSavedSettings = ({
  content,
  onPersist,
  tableDefaults,
  tableDisplay,
}: RenderWithSavedSettingsArgs) => {
  const page = (
    <GlobalSettingsProvider
      initialSettings={{ ...INITIAL_GLOBAL_SETTINGS, tableDisplay }}
    >
      <TableDefaultsContext value={tableDefaults}>
        {content}
      </TableDefaultsContext>
    </GlobalSettingsProvider>
  );
  const Stub = createRoutesStub([
    { Component: () => page, path: '/' },
    createPersistCookieRoute({ onPersist }),
  ]);

  return render(<Stub />);
};
