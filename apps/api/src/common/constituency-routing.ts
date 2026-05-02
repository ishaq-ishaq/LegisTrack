export function normalizeConstituencyName(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "");
}

const ALIASES: Record<string, string> = {
  CHARANCHI: "CHARANCI",
  MALUFASHI: "MALUMFASHI",
  DUTSINMA: "DUTSINMA",
  DANMUSA: "DANMUSA",
  MAIADUA: "MAIADUA"
};

export function constituencyRoutingKey(value: string) {
  const normalized = normalizeConstituencyName(value);
  return ALIASES[normalized] || normalized;
}
