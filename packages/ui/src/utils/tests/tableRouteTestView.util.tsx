/**
 * The route element a route-loaded table suite mounts: `TableLayout` over `useTableRoutePage`, under the providers a page gives it.
 */

import type { TablePageResponse } from '#ui/types/ui.types';

import { TableLayout } from '#ui/components/Table/TableLayout';
import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { INITIAL_GLOBAL_SETTINGS } from '#ui/contexts/GlobalSettingsContext/GlobalSettingsContext.constants';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { useTableRoutePage } from '#ui/hooks/useTableRoutePage.hook';

export const TableRouteTestView = <TData extends Record<string, unknown>>() => (
  <GlobalSettingsProvider initialSettings={INITIAL_GLOBAL_SETTINGS}>
    <NotificationProvider>
      <TableLayout<TData, TablePageResponse<TData>>
        {...useTableRoutePage<TData, TablePageResponse<TData>>()}
        dataSelector={(response) => response.data}
        dataTotalSelector={(response) => response.total ?? response.data.length}
      />
    </NotificationProvider>
  </GlobalSettingsProvider>
);
