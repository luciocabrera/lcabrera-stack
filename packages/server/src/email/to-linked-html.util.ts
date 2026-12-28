import { escapeHtml } from './escape-html.util.ts';
import { toOwnAddress } from './to-own-address.util.ts';
import { trimAddress } from './trim-address.util.ts';

const ADDRESSES = /(https?:\/\/[^\s<>"]+)/i;

type ToLinkedHtmlArgs = {
  readonly line: string;
  readonly linkStyle: string;
  readonly origin: string | undefined;
};

export const toLinkedHtml = ({ line, linkStyle, origin }: ToLinkedHtmlArgs) => {
  if (origin === undefined) return escapeHtml(line);

  return line
    .split(ADDRESSES)
    .map((part, index) => {
      if (index % 2 === 0) return escapeHtml(part);

      const address = trimAddress(part);
      const href = toOwnAddress({ address, origin });

      return href === undefined
        ? escapeHtml(part)
        : `<a href="${escapeHtml(href)}" style="${linkStyle}">${escapeHtml(address)}</a>${escapeHtml(part.slice(address.length))}`;
    })
    .join('');
};
