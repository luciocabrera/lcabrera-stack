import { isObject } from '@lcabrera/utils/guards/is-object.util';

type ReadAnswerTextArgs = {
  readonly body: unknown;
  readonly field: string;
};

export const readAnswerText = ({ body, field }: ReadAnswerTextArgs) => {
  const value = isObject(body) ? body[field] : undefined;

  return typeof value === 'string' && value !== '' ? value : undefined;
};
