import type {
  HTMLAttributes,
  HTMLInputAutoCompleteAttribute,
  ReactNode,
  Ref,
} from 'react';

import type { ButtonProps } from '#ui/components/Button';
import type { OptionAvatar } from '#ui/components/VirtualList';
import type { ConfirmationKinds } from '#ui/contexts/ConfirmationContext';

export type BooleanFieldDef<TValues extends Record<string, unknown>> =
  BaseFieldDef<TValues> & {
    readonly type: 'boolean';
    readonly variant?: 'checkbox' | 'toggle';
  };

export type ColorFieldDef<TValues extends Record<string, unknown>> =
  BaseFieldDef<TValues> & {
    /** Adds a control that opens the browser's own colour chooser. It works once the page has hydrated. */
    readonly hasCustomColor?: boolean;
    /** Each value as `#rrggbb`, never empty. A current value that is not among them stays, as one more choice. */
    readonly options: readonly FieldOption[];
    /** The text drawn on the chosen colour; left out, the colour's label. */
    readonly previewText?: string;
    readonly type: 'color';
  };

export type CurrencyFieldDef<TValues extends Record<string, unknown>> =
  BaseFieldDef<TValues> & {
    readonly currency?: string;
    readonly type: 'currency';
  };

export type CustomFieldDef<TValues extends Record<string, unknown>> =
  BaseFieldDef<TValues> & {
    readonly renderField: (args: RenderFieldArgs) => ReactNode;
    readonly type: 'custom';
  };

export type DateFieldDef<TValues extends Record<string, unknown>> =
  BaseFieldDef<TValues> & {
    readonly type: 'date' | 'datetime';
  };

export type FieldClientValidation = {
  readonly max?: number;
  readonly maxLength?: number;
  readonly message?: string;
  readonly min?: number;
  readonly minLength?: number;
  readonly pattern?: RegExp;
  readonly required?: boolean;
};

export type FieldErrors<TValues extends Record<string, unknown>> = Partial<
  Record<keyof TValues & string, string>
>;

export type FieldNode<TValues extends Record<string, unknown>> =
  | GroupFieldNode<TValues>
  | LeafFieldDef<TValues>
  | RowFieldNode<TValues>
  | TabFieldNode<TValues>;

export type FieldOption = {
  /** Drawn before the label by a `select` field, in its list and, in `single` mode, in the field once chosen; a `radio` and a `color` field leave it out. Its initials come from the label; `{}` draws only those. */
  readonly avatar?: OptionAvatar;
  /** Drawn under the label by a `radio` and a `color` field; a `select` leaves it out. */
  readonly description?: string;
  readonly label: string;
  readonly value: string;
};

export type FormConfirmation = {
  readonly cancelLabel?: string;
  readonly confirmLabel?: string;
  readonly description?: ReactNode;
  readonly kind: ConfirmationKinds;
  readonly title: string;
};

export type FormFooterAction<TValues extends Record<string, unknown>> = {
  readonly isDisabled?: boolean;
  readonly label: string;
  /** Called with the values as they are at the click, edits not yet sent included. */
  readonly onClick: (args: FormFooterActionArgs<TValues>) => void;
  /** Left out, the button is drawn as an outline button. */
  readonly variant?: ButtonProps['variant'];
};

export type FormFooterActionArgs<TValues extends Record<string, unknown>> = {
  readonly values: TValues;
};

export type FormHandle<TValues extends Record<string, unknown>> = {
  /** Replaces the values and the dirty baseline, filling the fields left out as mount does; with no argument, goes back to the baseline. Drops every error. */
  readonly reset: (values?: Partial<TValues>) => void;
  /** Replaces the given fields' values and drops their errors; the baseline stays, so the form is dirty where they differ from it. */
  readonly setValues: (values: Partial<TValues>) => void;
  /** Checks the fields as a submit does, also when nothing changed, and sends nothing. A field that passes keeps an error the server gave it. The first field with an error takes the focus, and the tab or group it is in opens. */
  readonly showErrors: () => void;
};

export type FormMode = 'create' | 'edit' | 'view';

export type FormProps<TValues extends Record<string, unknown>> = {
  readonly action?: string;
  readonly cancelLabel?: string;
  /** Left out, the form has no Cancel button and `cancelLabel` does nothing. */
  readonly cancelTo?: string;
  readonly children?: ReactNode;
  readonly fields: readonly FieldNode<TValues>[];
  /** Drawn in the footer after Submit and Cancel. */
  readonly footerActions?: readonly FormFooterAction<TValues>[];
  /** Set to false, the footer has no Submit button and the form is never sent, by Enter or otherwise. */
  readonly hasSubmit?: boolean;
  readonly initialValues?: Partial<TValues>;
  /** Left out, the footer sticks to the bottom edge while the end of the form is below it, where the browser supports it. Set to false, it stays after the last field. */
  readonly isFooterPinned?: boolean;
  readonly method?: 'delete' | 'patch' | 'post' | 'put';
  readonly mode: FormMode;
  /** Called after each edit that changes a value. Not called on mount or for `serverErrors`. */
  readonly onValuesChange?: (args: FormValuesChangeArgs<TValues>) => void;
  /** Neither method calls `onValuesChange`. */
  readonly ref?: Ref<FormHandle<TValues>>;
  readonly serverErrors?: FieldErrors<TValues>;
  /** Ask before a navigation to another pathname, a reload or a closed tab loses edits. Left out, a form with `cancelTo` asks and one without does not. */
  readonly shouldAskBeforeLeaving?: boolean;
  readonly submission?: FormSubmission;
  readonly submitLabel?: string;
  /** Called on a submit whose values pass validation. Return a question to ask before the form is sent, if the confirmation setting asks for its kind. */
  readonly toConfirmation?: (values: TValues) => FormConfirmation | undefined;
};

export type FormSubmission = 'fetcher' | 'navigation';

export type FormValuesChangeArgs<TValues extends Record<string, unknown>> = {
  readonly changedAccessor: keyof TValues & string;
  readonly values: TValues;
};

export type GroupFieldNode<TValues extends Record<string, unknown>> = {
  readonly collapsible?: boolean;
  readonly defaultCollapsed?: boolean;
  /** Shown under the heading, before the fields, and hidden with them while the group is collapsed. Assistive technology reads it as flat text. */
  readonly description?: ReactNode;
  readonly fields: readonly FieldNode<TValues>[];
  readonly label?: string;
  readonly type: 'group';
};

export type LeafFieldDef<TValues extends Record<string, unknown>> =
  | BooleanFieldDef<TValues>
  | ColorFieldDef<TValues>
  | CurrencyFieldDef<TValues>
  | CustomFieldDef<TValues>
  | DateFieldDef<TValues>
  | NumberFieldDef<TValues>
  | RadioFieldDef<TValues>
  | SelectFieldDef<TValues>
  | TextFieldDef<TValues>;

export type NumberFieldDef<TValues extends Record<string, unknown>> =
  BaseFieldDef<TValues> & {
    readonly type: 'number';
  };

export type RadioFieldDef<TValues extends Record<string, unknown>> =
  BaseFieldDef<TValues> & {
    readonly options: readonly FieldOption[];
    readonly type: 'radio';
  };

export type RenderFieldArgs = {
  /** The id of the error or the description shown under the field, when there is one. Put it on the control as `aria-describedby`. */
  readonly describedBy?: string;
  readonly error?: string;
  /** The id the field's label points at. Put it on the control. */
  readonly fieldId: string;
  readonly isDisabled: boolean;
  readonly onChange: (value: unknown) => void;
  readonly value: unknown;
};

export type RowFieldNode<TValues extends Record<string, unknown>> = {
  readonly fields: readonly FieldNode<TValues>[];
  readonly spans?: readonly number[];
  readonly type: 'row';
};

export type SelectFieldDef<TValues extends Record<string, unknown>> =
  BaseFieldDef<TValues> & {
    readonly mode?: 'multi' | 'single';
    readonly options: readonly FieldOption[];
    readonly type: 'select';
  };

export type TabFieldNode<TValues extends Record<string, unknown>> = (
  | {
      /** Called with a tab's label when the person picks it, and when a failed submit opens it for its first invalid field. */
      readonly onSelectedTabChange: (label: string) => void;
      /** The tab with this label is open until you pass another; a failed submit asks for its tab through `onSelectedTabChange`. */
      readonly selectedTab: string;
    }
  | {
      /** Called with a tab's label when the person picks it, and when a failed submit opens it for its first invalid field. */
      readonly onSelectedTabChange?: (label: string) => void;
      /** Left out, the form keeps the open tab. */
      readonly selectedTab?: never;
    }
) & {
  readonly tabs: readonly {
    /** Shown after the label, and read with it as the tab's name. */
    readonly badge?: ReactNode;
    readonly fields: readonly FieldNode<TValues>[];
    readonly label: string;
    /** Drawn first in the tab's panel, before its fields and without a card. */
    readonly notice?: ReactNode;
  }[];
  readonly type: 'tab';
};

export type TextFieldDef<TValues extends Record<string, unknown>> =
  BaseFieldDef<TValues> & {
    /** Left out, a single-line input renders `off`, or `new-password` when `type` is `password`, and asks password managers to skip it. */
    readonly autoComplete?: HTMLInputAutoCompleteAttribute;
    /** The keyboard a touch device shows, such as `numeric` for a code of digits; left out, `type` decides. */
    readonly inputMode?: HTMLAttributes<HTMLElement>['inputMode'];
    /** The language of the text, as a BCP 47 tag; put on the control and, in `view` mode, on the shown value. */
    readonly lang?: string;
  } & (
      | {
          /** Lines the textarea grows to before it scrolls; left out, `Textarea`'s default applies. */
          readonly maxRows?: number;
          /** Lines the textarea starts at; left out, the form's default height applies. */
          readonly rows?: number;
          readonly type: 'textarea';
        }
      | {
          readonly maxRows?: never;
          readonly rows?: never;
          readonly type: 'email' | 'password' | 'tel' | 'text';
        }
    );

type BaseFieldDef<TValues extends Record<string, unknown>> = {
  readonly accessor: keyof TValues & string;
  readonly clientValidation?: FieldClientValidation;
  readonly description?: string;
  readonly disabled?: boolean;
  readonly label: string;
  readonly placeholder?: string;
};
