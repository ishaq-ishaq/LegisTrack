export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";
const CLIENT_CACHE_TTL = 120_000;

type ClientCacheEntry<T> = {
  expiresAt: number;
  value: T;
};

const memoryCache = new Map<string, ClientCacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

export type Bill = {
  id: string;
  billNo: string;
  title: string;
  summary?: string;
  category?: string;
  stage: string;
  introducedAt?: string;
  lastActionAt?: string;
  createdAt?: string;
  updatedAt: string;
  sponsor?: { fullName: string; title?: string; constituency?: string; photoUrl?: string };
  stages?: { id: string; stage: string; note?: string; actionAt: string }[];
  documents?: {
    id: string;
    title: string;
    url: string;
    originalName: string;
    mimeType?: string;
    size?: number;
    createdAt?: string;
    updatedAt?: string;
  }[];
};

export type Assembly = {
  id: string;
  number: number;
  name: string;
  slug: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
};

export function assemblyDisplayName(assembly?: Pick<Assembly, "name" | "startDate" | "endDate"> | null) {
  if (!assembly) return "Selected Assembly";
  const start = assembly.startDate ? new Date(assembly.startDate).getFullYear() : null;
  const end = assembly.endDate ? new Date(assembly.endDate).getFullYear() : null;
  const years = start && end ? ` · ${start}-${end}` : start ? ` · from ${start}` : "";
  return `${assembly.name}${years}`;
}

export function withAssembly(path: string) {
  if (typeof window === "undefined") return path;
  const selected = new URLSearchParams(window.location.search).get("assembly");
  if (!selected) return path;
  return `${path}${path.includes("?") ? "&" : "?"}assembly=${encodeURIComponent(selected)}`;
}

function scopedPublicPath(path: string) {
  if (!path.startsWith("/public/")) return path;
  if (path.includes("assembly=") || path.includes("assemblyId=")) return path;
  if (path.startsWith("/public/assemblies") || path.startsWith("/public/parties")) return path;
  return withAssembly(path);
}

export async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    next: { revalidate: 30 }
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

export const fallbackHome = {
  metrics: {
    totalBills: 1,
    activeBills: 1,
    passedBills: 0,
    members: 2,
    committees: 1
  },
  recentBills: [
    {
      id: "sample",
      billNo: "KTSB-2026-001",
      title: "Katsina State Public Records and Legislative Transparency Bill",
      summary: "A sample bill showing lifecycle tracking, sponsorship, status visibility, and public discovery.",
      category: "Governance",
      stage: "COMMITTEE_REVIEW",
      updatedAt: new Date().toISOString(),
      sponsor: { fullName: "Aisha Bello", title: "Hon.", constituency: "Katsina Central" }
    }
  ],
  recentDocuments: []
};

export async function safeFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    return await fetchJson<T>(path);
  } catch {
    return fallback;
  }
}

export async function clientFetch<T>(path: string): Promise<T> {
  path = scopedPublicPath(path);
  const key = `${API_URL}${path}`;
  const now = Date.now();
  const hit = memoryCache.get(key);

  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }

  if (typeof window !== "undefined") {
    const raw = window.sessionStorage.getItem(`legistrack:${key}`);
    if (raw) {
      try {
        const stored = JSON.parse(raw) as ClientCacheEntry<T>;
        if (stored.expiresAt > now) {
          memoryCache.set(key, stored);
          return stored.value;
        }
      } catch {
        window.sessionStorage.removeItem(`legistrack:${key}`);
      }
    }
  }

  const existing = inFlight.get(key);
  if (existing) {
    return existing as Promise<T>;
  }

  const request = fetch(key, {
    headers: { Accept: "application/json" },
    cache: "default"
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }
      return response.json() as Promise<T>;
    })
    .then((value) => {
      const entry = { value, expiresAt: Date.now() + CLIENT_CACHE_TTL };
      memoryCache.set(key, entry);

      if (typeof window !== "undefined") {
        try {
          window.sessionStorage.setItem(`legistrack:${key}`, JSON.stringify(entry));
        } catch {
          // Ignore storage quota/privacy failures; memory cache still helps this tab.
        }
      }

      return value;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, request);
  return request;
}

export function warmPublicData(paths = ["/public/assemblies", "/public/home"]) {
  if (typeof window === "undefined") return;

  const warm = () => {
    paths.forEach((path) => {
      clientFetch(path).catch(() => {});
    });
  };

  const requestIdle = window.requestIdleCallback;
  if (requestIdle) {
    requestIdle(warm, { timeout: 2500 });
  } else {
    globalThis.setTimeout(warm, 800);
  }
}

export function stageLabel(stage?: string) {
  if (!stage) return "Draft";
  return stage
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function dateLabel(value?: string) {
  if (!value) return "Not recorded";
  return new Intl.DateTimeFormat("en-NG", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(value));
}

export function shortDateLabel(value?: string) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en-NG", { day: "2-digit", month: "short" }).format(new Date(value));
}

export function billStatusKind(stage?: string) {
  const normalized = stageLabel(stage);
  if (["Passed", "Assented"].includes(normalized)) return normalized;
  if (normalized.includes("Committee")) return "Committee";
  if (normalized.includes("Reading")) return "Pending";
  if (normalized.includes("Withdrawn")) return "Rejected";
  return "Draft";
}

export function sponsorName(sponsor?: { fullName?: string; title?: string }) {
  if (!sponsor?.fullName) return "Sponsor not recorded";
  return `${sponsor.title ? `${sponsor.title} ` : ""}${sponsor.fullName}`;
}
