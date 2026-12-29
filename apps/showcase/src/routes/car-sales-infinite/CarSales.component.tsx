import { TableRouteView } from '@lcabrera/ui';

import type { CarSale } from '@/services';

import { fetchCarSalesPage } from '@/services';

import type { CarSalesPaginatedResponse } from './CarSales.types';

export const CarSales = () => (
  <TableRouteView<CarSale, CarSalesPaginatedResponse>
    emptySearch={{ message: 'Search for a part of the model name.' }}
    fetchPage={fetchCarSalesPage}
    quickFilters={[{ columnKey: 'model', placeholder: 'Model' }]}
  />
);
