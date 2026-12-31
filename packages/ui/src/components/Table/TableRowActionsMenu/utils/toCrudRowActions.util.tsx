import type {
  TableCrudConfig,
  TableRowAction,
} from '#ui/components/Table/Table.types';
import type { useTranslations } from '#ui/hooks/useTranslations.hook';

import { EraserIcon, EyeIcon, FileTextIcon } from '#ui/components/Icons';
import { toNestedLink } from '#ui/components/Table/utils/toNestedLink.util';

type ToCrudRowActionsArgs = {
  readonly crud: TableCrudConfig;
  readonly onDelete: () => void;
  readonly record: string;
  readonly rowActions?: readonly TableRowAction[];
  readonly rowId: string;
  readonly search: string;
  readonly translations: Pick<
    ReturnType<typeof useTranslations>['table'],
    'delete' | 'edit' | 'view'
  >;
};

export const toCrudRowActions = ({
  crud,
  onDelete,
  record,
  rowActions = [],
  rowId,
  search,
  translations,
}: ToCrudRowActionsArgs): readonly TableRowAction[] => [
  {
    icon: <EyeIcon size={16} />,
    id: 'crud-read',
    isHidden: crud.read !== true,
    label: translations.view(record),
    ...toNestedLink({
      isNested: crud.isNested,
      search,
      to: `view/${rowId}`,
    }),
  },
  {
    icon: <FileTextIcon size={16} />,
    id: 'crud-update',
    isHidden: crud.update !== true,
    label: translations.edit(record),
    ...toNestedLink({
      isNested: crud.isNested,
      search,
      to: `edit/${rowId}`,
    }),
  },
  ...rowActions,
  {
    icon: <EraserIcon size={16} />,
    id: 'crud-delete',
    isDanger: true,
    isHidden: crud.delete !== true,
    label: translations.delete(record),
    onSelect: onDelete,
  },
];
