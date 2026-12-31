import { Form } from '@lcabrera/ui/components/Form';
import { Modal } from '@lcabrera/ui/components/Modal';
import { useLocation, useNavigate } from 'react-router';

import type { EnterpriseOrderValues } from '../config';
import type { OrderFormModalProps } from './OrderFormModal.types';

import { ENTERPRISE_ORDERS_PATH } from '../config';
import { buildCreateOrderFormFields } from '../utils/buildCreateOrderFormFields.util';
import { buildEditOrderFormFields } from '../utils/buildEditOrderFormFields.util';
import { styles } from './OrderFormModal.stylex';

export const OrderFormModal = ({
  initialValues,
  mode,
  serverErrors,
  submitLabel,
  title,
}: OrderFormModalProps) => {
  const navigate = useNavigate();
  const { search } = useLocation();

  const handleClose = () => {
    void navigate(
      { pathname: ENTERPRISE_ORDERS_PATH, search },
      { preventScrollReset: true },
    );
  };

  const fields =
    mode === 'create'
      ? buildCreateOrderFormFields()
      : buildEditOrderFormFields();

  return (
    <Modal
      bodyStylex={styles.flushBody}
      customStylex={styles.dialog}
      isOpen
      onClose={handleClose}
      title={title}
    >
      <Form<EnterpriseOrderValues>
        cancelTo={`${ENTERPRISE_ORDERS_PATH}${search}`}
        fields={fields}
        initialValues={initialValues}
        method='post'
        mode={mode}
        serverErrors={serverErrors}
        submitLabel={submitLabel}
      />
    </Modal>
  );
};
