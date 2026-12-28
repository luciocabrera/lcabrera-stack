import type { StyleXStyles } from '@stylexjs/stylex';

import type {
  OptionAvatar,
  VirtualListDataState,
} from '#ui/components/VirtualList';

export type VirtualSelectAttachedEdge = 'bottom' | 'top';

export type VirtualSelectMetaState = {
  readonly attachedEdge?: VirtualSelectAttachedEdge;
  readonly customStylex?: StyleXStyles;
  readonly describedBy?: string;
  readonly hasOwnLabel: boolean;
  readonly isAlwaysOpen: boolean;
  readonly isBusy: boolean;
  readonly isDisabled: boolean;
  readonly isInvalid?: boolean;
  readonly isListVisible: boolean;
  readonly isOpen: boolean;
  readonly isOpenedByTouch: boolean;
  readonly mode: VirtualSelectMode;
  readonly placeholder: string;
  readonly placement: VirtualSelectPlacement;
  readonly triggerId?: string;
};

export type VirtualSelectMode = 'multi' | 'single';

export type VirtualSelectOption = {
  /** Drawn before the label in the list, and in the trigger of a `single` select once chosen. Its initials come from the label; `{}` draws only those. */
  readonly avatar?: OptionAvatar;
  readonly label: string;
  readonly value: string;
};

export type VirtualSelectPlacement = 'auto' | 'bottom' | 'top';

export type VirtualSelectProps = {
  /** Ids of the texts that describe the select, such as its error. Read with the trigger. */
  readonly 'aria-describedby'?: string;
  readonly 'aria-invalid'?: boolean;
  /** Id of a label drawn outside the select, naming the trigger and the list. Ignored when `label` is set. */
  readonly 'aria-labelledby'?: string;
  /** The trigger edge that sits flush against a neighbouring control: square corners, and no border on `bottom`. */
  readonly attachedEdge?: VirtualSelectAttachedEdge;
  readonly customStylex?: StyleXStyles;
  readonly dataState?: VirtualListDataState;
  /** The id of the trigger, for a `<label htmlFor>`. Nothing carries it with `isAlwaysOpen`. */
  readonly id?: string;
  readonly isAlwaysOpen?: boolean;
  readonly isBusy?: boolean;
  /** Inert, but not loading: no shimmer, unlike `isBusy`. */
  readonly isDisabled?: boolean;
  readonly label?: string;
  readonly listboxId?: string;
  readonly listMaxHeight?: string;
  /** `single` keeps its value when the chosen option is picked again; give an optional list an option with an empty value to clear it. */
  readonly mode: VirtualSelectMode;
  readonly name?: string;
  readonly onChange: (selected: string[]) => void;
  /** Called once per mount; a new function does not fetch again, so change the `key` for that. */
  readonly onFetchInitial?: (signal: AbortSignal) => Promise<void> | void;
  readonly onFetchMore?: () => Promise<void> | void;
  readonly onOpenChange?: (isOpen: boolean) => void;
  readonly options?: readonly string[] | readonly VirtualSelectOption[];
  readonly placeholder?: string;
  /** `auto` (the default) opens below and flips above only when below cannot fit a few rows. */
  readonly placement?: VirtualSelectPlacement;
  readonly selected: readonly string[];
  readonly shouldFillHeight?: boolean;
  /** Shows how many options are loaded in the list's footer. Defaults to `true`. */
  readonly shouldShowLoadedCount?: boolean;
};
