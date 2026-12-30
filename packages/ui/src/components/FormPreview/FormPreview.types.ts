import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode, RefObject } from 'react';

import type { FormHandle } from '#ui/components/Form/Form.types';
import type { Translations } from '#ui/contexts/TranslationsContext/TranslationsContext.types';

export type FormPreviewOption<TValue extends string = string> = {
  readonly label: string;
  readonly value: TValue;
};

export type FormPreviewPathArgs<
  TPage extends string = string,
  TLanguage extends string = string,
> = {
  /** Unset when there are no `languages`. */
  readonly language: TLanguage | undefined;
  readonly page: TPage;
};

export type FormPreviewProps<
  TPage extends string = string,
  TLanguage extends string = string,
> = {
  /** The route a save choice submits to. Defaults to the current route. */
  readonly action?: string;
  readonly customStylex?: StyleXStyles;
  /** While any is present the frame is not shown and nothing is posted to it. */
  readonly errors?: readonly string[];
  /** The form's values when the preview opened; the dialog is open while this is set. File entries are not sent to the frame. */
  readonly formData: FormData | undefined;
  /** The `ref` of the `Form` behind the preview. After the dialog closes with `errors`, that form shows its errors and focuses the first. */
  readonly formRef?: RefObject<null | Pick<
    FormHandle<Record<string, unknown>>,
    'showErrors'
  >>;
  /** The `name` of the frame the values are posted into. Defaults to `form-preview`. */
  readonly frameName?: string;
  readonly getPath: (args: FormPreviewPathArgs<TPage, TLanguage>) => string;
  /** Each one replaces the `formPreview` translation of the same key. */
  readonly labels?: Partial<Translations['formPreview']>;
  /** The field the chosen language is posted under. Defaults to `preview-language`. */
  readonly languageFieldName?: string;
  /** The first one is shown first; the toggle appears when there are two or more. */
  readonly languages?: readonly FormPreviewOption<TLanguage>[];
  readonly onClose: () => void;
  /** The field the chosen page is posted under. Defaults to `preview-page`. */
  readonly pageFieldName?: string;
  /** The first one is shown first; the toggle appears when there are two or more. */
  readonly pages: readonly [
    FormPreviewOption<TPage>,
    ...FormPreviewOption<TPage>[],
  ];
  /** Replaces the warning box that lists `errors`. */
  readonly renderErrors?: (errors: readonly string[]) => ReactNode;
  /** The last one is the primary button, and is drawn first. Defaults to one choice labelled by the `formPreview.save` translation. */
  readonly saveChoices?: readonly FormPreviewSaveChoice[];
  /** The first one is shown first; the toggle appears when there are two or more. Without any, the frame takes the dialog's width. */
  readonly screens?: readonly FormPreviewScreen[];
  /** Defaults to `false`: the dialog stays open until the parent closes it, and its save choices are disabled only while the router navigates. */
  readonly shouldCloseOnSave?: boolean;
};

export type FormPreviewSaveChoice = {
  readonly label: string;
  /** Fields set on top of the form's values before it is submitted. */
  readonly overrides?: Readonly<Record<string, string>>;
};

export type FormPreviewScreen = FormPreviewOption & {
  /** The frame's width in CSS pixels; the page is scaled down to fit when the dialog is narrower. */
  readonly width: number;
};
