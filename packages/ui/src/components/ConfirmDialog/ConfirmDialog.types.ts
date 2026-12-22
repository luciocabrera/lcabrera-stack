export type ConfirmDialogProps = {
  readonly cancelLabel?: string;
  readonly confirmLabel?: string;
  readonly description?: string;
  readonly isOpen: boolean;
  readonly onCancel: () => void;
  /** Runs on confirm, before the form submits when `submit` is set. The dialog closes only when `isOpen` turns false. */
  readonly onConfirm: () => void;
  /** Makes the confirm button the form's submitter: `type="submit"` with these attributes. Keep the dialog mounted until the submission has started. */
  readonly submit?: ConfirmDialogSubmit;
  readonly title: string;
};

type ConfirmDialogSubmit = {
  /** The `id` of the form to submit; unset, the form that contains the dialog. */
  readonly form?: string;
  /** Sent with the form data as the submitter's name. */
  readonly name?: string;
  /** Sent with the form data as the submitter's value, under `name`. */
  readonly value?: string;
};
