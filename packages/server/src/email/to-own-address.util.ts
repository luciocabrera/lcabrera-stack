type ToOwnAddressArgs = {
  readonly address: string;
  readonly origin: string;
};

export const toOwnAddress = ({ address, origin }: ToOwnAddressArgs) => {
  const url = URL.parse(address);

  if (url === null || url.origin !== URL.parse(origin)?.origin) {
    return undefined;
  }

  const isPlain =
    url.username === '' && url.password === '' && !address.includes('\\');

  return isPlain ? url.href : undefined;
};
