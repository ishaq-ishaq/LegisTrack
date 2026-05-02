export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export type Assembly = {
  id: string;
  number: number;
  name: string;
  slug: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
};

export function dateLabel(value?: string) {
  if (!value) return "Not recorded";
  return new Intl.DateTimeFormat("en-NG", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

export function stageLabel(stage?: string) {
  if (!stage) return "Draft";
  return stage
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
