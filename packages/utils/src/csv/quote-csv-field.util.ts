type QuoteCsvFieldArgs = {
  readonly separator: string;
  readonly text: string;
};

export const quoteCsvField = ({ separator, text }: QuoteCsvFieldArgs) =>
  [separator, '"', '\r', '\n'].some((part) => text.includes(part))
    ? `"${text.replaceAll('"', '""')}"`
    : text;
