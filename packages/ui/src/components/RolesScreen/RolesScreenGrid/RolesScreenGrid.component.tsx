import type { TableColumn } from '#ui/components/Table/Table.types';

import { Table } from '#ui/components/Table';

import type { RolesScreenRow } from '../RolesScreen.types';
import type { RolesScreenGridProps } from './RolesScreenGrid.types';

import { RolesScreenCell } from '../RolesScreenCell/RolesScreenCell.component';
import { getPermissionLock } from '../utils/getPermissionLock.util';
import { readGrantedKeys } from '../utils/readGrantedKeys.util';
import { toggleGrantedKey } from '../utils/toggleGrantedKey.util';
import { toRolesScreenGrid } from '../utils/toRolesScreenGrid.util';

const ACTION_COLUMN_PREFIX = 'action-';

const ACTION_COLUMN_WIDTH = 104;

export const RolesScreenGrid = ({
  actionLabels = {},
  customStylex,
  field,
  grantableKeys,
  labels,
  permissionLabels = {},
  permissions,
  resourceLabels = {},
}: RolesScreenGridProps) => {
  const grantedKeys = readGrantedKeys(field.value);
  const granted = new Set(grantedKeys);
  const grantable = grantableKeys && new Set(grantableKeys);
  const { actions, rows } = toRolesScreenGrid(permissions);
  const toActionLabel = (action: string) => actionLabels[action] ?? action;
  const toResourceLabel = (resource: string) =>
    resourceLabels[resource] ?? resource;

  const resourceColumn: TableColumn<RolesScreenRow> = {
    isPrimaryKey: true,
    isSortable: false,
    key: 'resource',
    label: labels.resource,
    render: ({ resource }) => toResourceLabel(resource),
    shouldFitLabel: true,
  };

  const actionColumns = actions.map((action): TableColumn<RolesScreenRow> => ({
    align: 'center',
    isSortable: false,
    key: ACTION_COLUMN_PREFIX + action,
    label: toActionLabel(action),
    render: ({ permissions: cells, resource }) => {
      const permission = cells.get(action);

      return (
        permission && (
          <RolesScreenCell
            isDisabled={field.isDisabled}
            isGranted={granted.has(permission.key)}
            label={
              permissionLabels[permission.key] ??
              labels.permission({
                action: toActionLabel(action),
                resource: toResourceLabel(resource),
              })
            }
            lock={getPermissionLock({
              grantableKeys: grantable,
              labels,
              permission,
            })}
            onToggle={() => {
              field.onChange(
                toggleGrantedKey({ grantedKeys, key: permission.key }),
              );
            }}
          />
        )
      );
    },
    shouldFitLabel: true,
    width: ACTION_COLUMN_WIDTH,
  }));

  return (
    <Table
      aria-describedby={field.describedBy}
      columns={[resourceColumn, ...actionColumns]}
      customStylex={customStylex}
      id={field.fieldId}
      layout='static'
      response={rows}
      title={labels.title}
    />
  );
};
