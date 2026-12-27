import type {
  ConfirmationKind,
  ConfirmationKinds,
  ConfirmationSetting,
} from '../ConfirmationContext.types';

type ShouldConfirmArgs = {
  readonly kind: ConfirmationKinds;
  readonly setting: ConfirmationSetting;
};

export const shouldConfirm = ({ kind, setting }: ShouldConfirmArgs) => {
  const kinds: readonly ConfirmationKind[] = [kind].flat();

  return kinds.some((item) => item === 'always' || setting[item] !== false);
};
