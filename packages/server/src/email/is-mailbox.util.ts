import { LINE_BREAK } from './email.constants.ts';

const NAMED_ADDRESS = /^[^<>]*<([^<>]+)>$/;
const ADDRESS = /^[^\s<>@,;]+@[^\s<>@,;]+$/;
const DOTTED_DOMAIN = /@[^.]+\./;
const EMPTY_LABEL = /[.@]\.|\.$/;

export const isMailbox = (value: string) => {
  const address = NAMED_ADDRESS.exec(value)?.[1] ?? value;

  return (
    !LINE_BREAK.test(value) &&
    ADDRESS.test(address) &&
    DOTTED_DOMAIN.test(address) &&
    !EMPTY_LABEL.test(address)
  );
};
