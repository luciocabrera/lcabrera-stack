import type { ReactNode, RefObject } from 'react';

export type FormLeaveGuardProps = {
  /** An element of the form. */
  readonly anchorRef: RefObject<HTMLElement | null>;
};

export type FormLeaveHostProps = {
  readonly children: ReactNode;
};

export type FormLeaveQuestionProps = {
  readonly sources: readonly FormLeaveSource[];
  readonly unsavedFormIds: readonly string[];
};

export type FormLeaveSource = {
  readonly element: HTMLElement;
  readonly formId: string;
  /** False once the form's element has left the document. */
  readonly isUnsaved: () => boolean;
  readonly subscribe: (callback: () => void) => () => void;
  /** Whether the navigation that follows may leave the form without a question; the answer counts once. */
  readonly takePermission: () => boolean;
};

export type FormLeaveState = {
  readonly sources: readonly FormLeaveSource[];
};
