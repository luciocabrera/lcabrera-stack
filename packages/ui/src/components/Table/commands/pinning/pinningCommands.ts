import { PinLeftIcon, PinOffIcon, PinRightIcon } from '#ui/components/Icons';

import type { CommandDescriptor, CommandId } from '../commands.types';

export const PIN_LEFT_COMMAND = {
  icon: PinLeftIcon,
  id: 'column.pin.left' as CommandId,
} satisfies CommandDescriptor;

export const PIN_RIGHT_COMMAND = {
  icon: PinRightIcon,
  id: 'column.pin.right' as CommandId,
} satisfies CommandDescriptor;

export const CLEAR_PINNING_COMMAND = {
  icon: PinOffIcon,
  id: 'column.pin.clear' as CommandId,
} satisfies CommandDescriptor;
