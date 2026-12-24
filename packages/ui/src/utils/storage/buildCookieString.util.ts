type BuildCookieStringArgs = {
  readonly expiresAt: Date;
  readonly key: string;
  readonly secure?: boolean;
  readonly value: string;
};

export const buildCookieString = ({
  expiresAt,
  key,
  secure = false,
  value,
}: BuildCookieStringArgs) =>
  `${key}=${encodeURIComponent(value)}; expires=${expiresAt.toUTCString()}; path=/; SameSite=Lax${secure ? '; Secure' : ''}`;
