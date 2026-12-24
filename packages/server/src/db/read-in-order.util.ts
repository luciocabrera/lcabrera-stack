export const readInOrder = async <TResult>(
  reads: readonly (() => Promise<TResult>)[],
) => {
  const results: TResult[] = [];

  for (const read of reads) {
    results.push(await read());
  }

  return results;
};
