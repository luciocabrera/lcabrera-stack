type ToggleGrantedKeyArgs = {
  readonly grantedKeys: readonly string[];
  readonly key: string;
};

export const toggleGrantedKey = ({ grantedKeys, key }: ToggleGrantedKeyArgs) =>
  grantedKeys.includes(key)
    ? grantedKeys.filter((grantedKey) => grantedKey !== key)
    : [...grantedKeys, key];
