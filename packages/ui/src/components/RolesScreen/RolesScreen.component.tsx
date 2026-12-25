import { useState } from 'react';

import { Form } from '#ui/components/Form';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { RolesScreenProps, RolesScreenValues } from './RolesScreen.types';

import { RolesScreenGrid } from './RolesScreenGrid/RolesScreenGrid.component';
import { toRolesScreenChange } from './utils/toRolesScreenChange.util';

export const RolesScreen = ({
  isSystemRole = false,
  labels,
  onSave,
  permissions,
  roleKeys,
  ...gridProps
}: RolesScreenProps) => {
  const { rolesScreen } = useTranslations();
  const texts = { ...rolesScreen, ...labels };
  const initialKeys = isSystemRole
    ? permissions.map(({ key }) => key)
    : roleKeys;
  const [editedKeys, setEditedKeys] = useState(initialKeys);
  const { addedKeys, removedKeys } = toRolesScreenChange({
    grantedKeys: editedKeys,
    roleKeys,
  });

  return (
    <Form<RolesScreenValues>
      fields={[
        {
          accessor: 'grantedKeys',
          ...(isSystemRole && { description: texts.systemRole }),
          label: texts.title,
          renderField: (field) => (
            <RolesScreenGrid
              {...gridProps}
              field={field}
              labels={texts}
              permissions={permissions}
            />
          ),
          type: 'custom',
        },
      ]}
      footerActions={[
        {
          isDisabled: addedKeys.length + removedKeys.length === 0,
          label: texts.save,
          onClick: ({ values }) => {
            onSave(
              toRolesScreenChange({
                grantedKeys: values.grantedKeys,
                roleKeys,
              }),
            );
          },
          variant: 'primary',
        },
      ]}
      hasSubmit={false}
      initialValues={{ grantedKeys: initialKeys }}
      mode={isSystemRole ? 'view' : 'edit'}
      onValuesChange={({ values }) => {
        setEditedKeys(values.grantedKeys);
      }}
    />
  );
};
