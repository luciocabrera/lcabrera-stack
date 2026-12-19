import type { RadioOption } from '#ui/components/RadioOptionGroup';
import type {
  OrderConflictResolution,
  OrderConflictResolutionPreferenceOption,
  PinConflictResolutionPreferenceOption,
  PinSidePreferenceOption,
  UnpinConflictResolution,
  UnpinConflictResolutionPreferenceOption,
} from '#ui/types/pinningPreferences.types';
import type { PinConflictResolution, PinSide } from '#ui/types/ui.types';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

export const ORDER_CONFLICT_OPTIONS: readonly RadioOption<OrderConflictResolution>[] =
  [
    {
      ...DEFAULT_TRANSLATIONS.orderConflictOptions['remove-conflicting-pins'],
      value: 'remove-conflicting-pins',
    },
    {
      ...DEFAULT_TRANSLATIONS.orderConflictOptions['reset-all-pins'],
      value: 'reset-all-pins',
    },
    {
      ...DEFAULT_TRANSLATIONS.orderConflictOptions['pin-to-match-order'],
      value: 'pin-to-match-order',
    },
  ];

export const ORDER_CONFLICT_PREFERENCE_OPTIONS: readonly RadioOption<OrderConflictResolutionPreferenceOption>[] =
  [
    ...ORDER_CONFLICT_OPTIONS,
    {
      description: 'Keep prompting every time column order breaks pinning',
      label: 'Always ask',
      value: 'always-ask',
    },
  ];

export const PIN_SIDE_OPTIONS: readonly RadioOption<PinSide>[] = [
  {
    ...DEFAULT_TRANSLATIONS.pinSideOptions['closest-edge'],
    value: 'closest-edge',
  },
  { ...DEFAULT_TRANSLATIONS.pinSideOptions.left, value: 'left' },
  { ...DEFAULT_TRANSLATIONS.pinSideOptions.right, value: 'right' },
];

export const PIN_SIDE_PREFERENCE_OPTIONS: readonly RadioOption<PinSidePreferenceOption>[] =
  [
    ...PIN_SIDE_OPTIONS,
    {
      description: 'Keep prompting every time you pin a column',
      label: 'Always ask',
      value: 'always-ask',
    },
  ];

export const PIN_CONFLICT_OPTIONS: readonly RadioOption<PinConflictResolution>[] =
  [
    {
      ...DEFAULT_TRANSLATIONS.pinConflictOptions['move-column'],
      value: 'move-column',
    },
    {
      ...DEFAULT_TRANSLATIONS.pinConflictOptions['pin-all-between'],
      value: 'pin-all-between',
    },
    {
      ...DEFAULT_TRANSLATIONS.pinConflictOptions['pin-only'],
      value: 'pin-only',
    },
  ];

export const PIN_CONFLICT_PREFERENCE_OPTIONS: readonly RadioOption<PinConflictResolutionPreferenceOption>[] =
  [
    ...PIN_CONFLICT_OPTIONS,
    {
      description: 'Keep prompting every time there is a pin conflict',
      label: 'Always ask',
      value: 'always-ask',
    },
  ];

export const UNPIN_CONFLICT_OPTIONS: readonly RadioOption<UnpinConflictResolution>[] =
  [
    {
      ...DEFAULT_TRANSLATIONS.unpinConflictOptions['unpin-beyond'],
      value: 'unpin-beyond',
    },
    {
      ...DEFAULT_TRANSLATIONS.unpinConflictOptions['reorder-to-fill'],
      value: 'reorder-to-fill',
    },
  ];

export const UNPIN_CONFLICT_PREFERENCE_OPTIONS: readonly RadioOption<UnpinConflictResolutionPreferenceOption>[] =
  [
    ...UNPIN_CONFLICT_OPTIONS,
    {
      description: 'Keep prompting every time there is an unpin conflict',
      label: 'Always ask',
      value: 'always-ask',
    },
  ];
