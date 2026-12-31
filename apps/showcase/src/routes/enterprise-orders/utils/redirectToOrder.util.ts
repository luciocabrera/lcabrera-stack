import { redirect } from 'react-router';

import { ENTERPRISE_ORDERS_PATH } from '../config';

type RedirectToOrderArgs = {
  readonly orderId: number;
  readonly request: Request;
};

export const redirectToOrder = ({ orderId, request }: RedirectToOrderArgs) => {
  const { search } = new URL(request.url);

  return redirect(`${ENTERPRISE_ORDERS_PATH}/view/${orderId}${search}`);
};
