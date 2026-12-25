import type { RenderFieldArgs } from '#ui/components/Form/Form.types';

import type { RolesScreenLabels, RolesScreenProps } from '../RolesScreen.types';

export type RolesScreenGridProps = Pick<
  RolesScreenProps,
  | 'actionLabels'
  | 'customStylex'
  | 'grantableKeys'
  | 'permissionLabels'
  | 'permissions'
  | 'resourceLabels'
> & {
  readonly field: RenderFieldArgs;
  readonly labels: RolesScreenLabels;
};
