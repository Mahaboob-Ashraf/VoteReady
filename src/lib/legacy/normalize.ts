const tokenAliases: Record<string, string> = {
  t: "taarin",
  tarin: "taarin",
  thaarin: "taarin",
  taren: "taarin",
  velluma: "veluma",
  velumaa: "veluma",
  neerin: "nerin",
  nereen: "nerin",
  naveera: "navira",
  namuna: "demo",
  namoona: "demo",
};

export function normalizeText(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en")
    .replace(/[\p{P}\p{S}]+/gu, " ")
    .trim()
    .split(/\s+/u)
    .filter(Boolean)
    .map((token) => tokenAliases[token] ?? token)
    .join(" ");
}

export function normalizedTokens(value: string | null | undefined): string[] {
  const normalized = normalizeText(value);
  return normalized ? normalized.split(" ") : [];
}
