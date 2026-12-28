import { UI_BUILD_ENV, UI_BUILD_FORMS } from './uiBuild.constants.ts';

export const readUiBuildForm = (value: string | undefined) => {
  const form = UI_BUILD_FORMS.find((candidate) => candidate === value);

  if (value === undefined || form !== undefined) return form;

  throw new Error(
    `${UI_BUILD_ENV} must be "compiled" or "uncompiled", not "${value}".`,
  );
};
