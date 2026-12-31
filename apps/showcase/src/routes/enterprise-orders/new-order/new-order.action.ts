import type { ActionFunctionArgs } from 'react-router';

import { getErrorMessage } from '@lcabrera/utils/errors/get-error-message.util';
import { redirect } from 'react-router';

import { SYSTEM_ACTOR } from '@/auth/auth.constants';
import { authContext } from '@/auth/authContext';

import {
  getNextOrderId,
  insertOrder,
} from '../.server/enterpriseOrders.service';
import {
  ENTERPRISE_ORDERS_PATH,
  parseOrderFormData,
  toOrderFieldErrors,
  toOrderInsertValues,
} from '../config';

export const action = async ({ context, request }: ActionFunctionArgs) => {
  const formData = await request.formData();
  const parsed = parseOrderFormData(formData);

  if (!parsed.success) {
    return { errors: toOrderFieldErrors({ error: parsed.error }) };
  }

  try {
    const actor = context.get(authContext).sub ?? SYSTEM_ACTOR;
    const orderId = await getNextOrderId();
    const values = toOrderInsertValues({
      actor,
      input: parsed.data,
      now: new Date(),
      orderId,
    });
    await insertOrder({ values });

    const { search } = new URL(request.url);

    return redirect(`${ENTERPRISE_ORDERS_PATH}/view/${orderId}${search}`);
  } catch (error) {
    return {
      errors: {
        customer_name: getErrorMessage({
          error,
          fallback: 'Failed to create the order.',
        }),
      },
    };
  }
};
