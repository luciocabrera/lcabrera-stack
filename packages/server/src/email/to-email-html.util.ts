import type { EmailTheme } from './email.types.ts';

import { DEFAULT_EMAIL_THEME, LINE_BREAK } from './email.constants.ts';
import { escapeHtml } from './escape-html.util.ts';
import { toLinkedHtml } from './to-linked-html.util.ts';
import { toStyleValue } from './to-style-value.util.ts';

type ToEmailHtmlArgs = {
  /** Shown above the text. */
  readonly heading?: string;
  /** The language of the text, such as `en`. */
  readonly language?: string;
  /** Where your site is, such as `https://site.example`: only its addresses become links. */
  readonly origin?: string;
  readonly text: string;
  readonly theme?: EmailTheme;
};

export const toEmailHtml = ({
  heading,
  language,
  origin,
  text,
  theme = {},
}: ToEmailHtmlArgs) => {
  const {
    backgroundColor = DEFAULT_EMAIL_THEME.backgroundColor,
    fontFamily = DEFAULT_EMAIL_THEME.fontFamily,
    linkColor = DEFAULT_EMAIL_THEME.linkColor,
    textColor = DEFAULT_EMAIL_THEME.textColor,
  } = theme;
  const bodyStyle = [
    'margin:0',
    'padding:24px',
    `background-color:${toStyleValue({ name: 'backgroundColor', value: backgroundColor })}`,
    `color:${toStyleValue({ name: 'textColor', value: textColor })}`,
    `font-family:${toStyleValue({ name: 'fontFamily', value: fontFamily })}`,
    'font-size:16px',
    'line-height:1.5',
    'overflow-wrap:break-word',
  ].join(';');
  const linkStyle = `color:${toStyleValue({ name: 'linkColor', value: linkColor })}`;
  const languageAttribute =
    language === undefined ? '' : ` lang="${escapeHtml(language)}"`;
  const headingHtml =
    heading === undefined
      ? ''
      : `<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3">${escapeHtml(heading)}</h1>`;
  const textHtml = text
    .split(LINE_BREAK)
    .map((line) => toLinkedHtml({ line, linkStyle, origin }))
    .join('<br>');

  return `<!doctype html><html${languageAttribute}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0"><div style="${bodyStyle}">${headingHtml}<div>${textHtml}</div></div></body></html>`;
};
