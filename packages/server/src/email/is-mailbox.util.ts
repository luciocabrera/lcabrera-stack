import { LINE_BREAK } from './email.constants.ts';

const NAMED_ADDRESS = /^[^<>]*<([^<>]+)>$/;
const ADDRESS_PART = /^[^\s<>,;]+$/;

export const isMailbox = (value: string) => {
  if (LINE_BREAK.test(value)) return false;

  const address = NAMED_ADDRESS.exec(value)?.[1] ?? value;
  const [local = '', domain = '', ...rest] = address.split('@');
  const labels = domain.split('.');

  return (
    rest.length === 0 &&
    ADDRESS_PART.test(local) &&
    ADDRESS_PART.test(domain) &&
    labels.length > 1 &&
    labels.every((label) => label !== '')
  );
};
