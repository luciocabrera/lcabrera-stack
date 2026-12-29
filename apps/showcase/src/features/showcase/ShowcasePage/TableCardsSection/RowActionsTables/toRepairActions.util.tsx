import type { TableRowAction } from '@lcabrera/ui/components/Table/Table.types';

import { EraserIcon, EyeIcon, PaidIcon } from '@lcabrera/ui/components/Icons';

type ToRepairActionsArgs = {
  readonly item: string;
  readonly onDone: (message: string) => void;
};

const ICON_SIZE = 16;

export const toRepairActions = ({
  item,
  onDone,
}: ToRepairActionsArgs): readonly TableRowAction[] => [
  {
    icon: <EyeIcon size={ICON_SIZE} />,
    id: 'view',
    isHidden: item === 'Sailcloth',
    label: 'View details',
    to: `?repair=${encodeURIComponent(item)}`,
  },
  {
    disabledReason: item === 'Sailcloth' ? 'No price agreed yet' : undefined,
    icon: <PaidIcon size={ICON_SIZE} />,
    id: 'pay',
    isHidden: item === 'Garden gate',
    label: 'Mark as paid',
    onSelect: () => {
      onDone(`${item} is paid`);
    },
  },
  {
    icon: <EraserIcon size={ICON_SIZE} />,
    id: 'remove',
    isDanger: true,
    isHidden: item !== 'Oak chair',
    label: 'Remove',
    onSelect: () => {
      onDone(`${item} is removed`);
    },
  },
];
