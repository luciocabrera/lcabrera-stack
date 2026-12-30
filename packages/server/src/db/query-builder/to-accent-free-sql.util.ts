export const toAccentFreeSql = (operand: string) =>
  String.raw`regexp_replace(normalize(${operand}, NFD), '[\u0300-\u036f]', '', 'g')`;
