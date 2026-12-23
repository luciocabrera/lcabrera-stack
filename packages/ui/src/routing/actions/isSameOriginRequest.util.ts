export const isSameOriginRequest = ({ headers, url }: Request) => {
  const { origin } = new URL(url);
  const fetchSite = headers.get('Sec-Fetch-Site') ?? 'same-origin';

  return (
    fetchSite === 'same-origin' && (headers.get('Origin') ?? origin) === origin
  );
};
