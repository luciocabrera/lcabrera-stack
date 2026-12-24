type ReadFirstHeaderValueArgs = {
  readonly headers: Headers;
  readonly name: string;
};

export const readFirstHeaderValue = ({
  headers,
  name,
}: ReadFirstHeaderValueArgs) => headers.get(name)?.split(',', 1)[0]?.trim();
