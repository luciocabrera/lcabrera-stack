import { expect, it } from 'vite-plus/test';

import { redirectToOrder } from './redirectToOrder.util';

it.each([
  {
    location: '/enterprise-orders/view/7',
    name: 'an address without a search string',
    url: 'http://localhost/enterprise-orders/edit/7',
  },
  {
    location: '/enterprise-orders/view/7?sort=order_date',
    name: 'an address with a search string',
    url: 'http://localhost/enterprise-orders/edit/7?sort=order_date',
  },
])('goes to the order from $name', ({ location, url }) => {
  const response = redirectToOrder({ orderId: 7, request: new Request(url) });

  expect(response.status).toBe(302);
  expect(response.headers.get('Location')).toBe(location);
});
