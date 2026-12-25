export const decodeHashTargetId = (hash: string) => {
  if (hash.length <= 1) return undefined;

  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return undefined;
  }
};
