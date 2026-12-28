type ReadAnswerArgs = {
  /** Rejects when the time for the request is up. */
  readonly expiry: Promise<never>;
  readonly response: Response;
};

export const readAnswer = async ({
  expiry,
  response,
}: ReadAnswerArgs): Promise<unknown> => {
  try {
    return await Promise.race([expiry, response.json()]);
  } catch {
    return undefined;
  }
};
