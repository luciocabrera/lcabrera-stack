import { LINE_BREAK } from './email.constants.ts';

const NAMED_ADDRESS = /^(?:"[^"\\<>]*" *|[^"\\<>,;:@]*)<([^<>]+)>$/;
const ADDRESS = /^[^\s<>@,;:"\\()[\]]+@[^\s<>@,;:"\\()[\]]+$/;

export const isMailbox = (value: string) => {
  const address = NAMED_ADDRESS.exec(value)?.[1] ?? value;
  const labels = address.split('@', 2)[1]?.split('.');

  return (
    !LINE_BREAK.test(value) &&
    ADDRESS.test(address) &&
    labels !== undefined &&
    labels.length >= 2 &&
    !labels.includes('')
  );
};
