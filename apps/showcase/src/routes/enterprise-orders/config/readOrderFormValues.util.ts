import { isCheckboxChecked } from '@lcabrera/utils/forms/is-checkbox-checked.util';
import { readFormString } from '@lcabrera/utils/forms/read-form-string.util';
import { z } from 'zod';

import { enterpriseOrderSchema } from './enterpriseOrders.schema';

type ReadOrderFormValuesArgs = {
  readonly formData: FormData;
};

export const readOrderFormValues = ({ formData }: ReadOrderFormValuesArgs) =>
  Object.fromEntries(
    Object.entries(enterpriseOrderSchema.shape).map(([name, field]) => [
      name,
      field instanceof z.ZodBoolean
        ? isCheckboxChecked({ formData, name })
        : readFormString({ formData, name }),
    ]),
  );
