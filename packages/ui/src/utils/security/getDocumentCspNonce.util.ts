export const getDocumentCspNonce = () => {
  const nonce = document.querySelector<HTMLElement>('[nonce]')?.nonce;

  return nonce === '' ? undefined : nonce;
};
