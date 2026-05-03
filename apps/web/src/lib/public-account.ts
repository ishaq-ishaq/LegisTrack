"use client";

import { API_URL } from "./api";

const TOKEN_KEY = "legistrack_public_token";
const USER_KEY = "legistrack_public_user";
export const PUBLIC_SESSION_EVENT = "legistrack-public-session";

export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  photoUrl?: string | null;
  bio?: string | null;
  lgaId?: string | null;
  wardId?: string | null;
  pollingUnitId?: string | null;
  lga?: { id: string; name: string } | null;
  ward?: { id: string; name: string } | null;
  pollingUnit?: { id: string; code: string; name: string; lgaId: string; wardId: string } | null;
};

export function getPublicToken() {
  return typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
}

export function getPublicUser(): PublicUser | null {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(USER_KEY) || "null"); } catch { return null; }
}

export function savePublicSession(data: { accessToken: string; user: PublicUser }) {
  localStorage.removeItem("legistrack_member_token");
  localStorage.removeItem("legistrack_member_user");
  localStorage.setItem(TOKEN_KEY, data.accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  window.dispatchEvent(new Event(PUBLIC_SESSION_EVENT));
  window.dispatchEvent(new Event("legistrack-member-session"));
}

export function clearPublicSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(PUBLIC_SESSION_EVENT));
}

export async function publicAccountFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getPublicToken();
  if (!token) throw new Error("Please sign in first");
  const isFormData = init.body instanceof FormData;

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...(init.headers as Record<string, string> | undefined)
    }
  });

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) clearPublicSession();
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Request failed: ${response.status}`);
  }

  return response.status === 204 ? null as T : response.json();
}

export async function publicAuth(path: "/auth/public/login" | "/auth/public/register", body: Record<string, string>) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Authentication failed");
  }

  const data = await response.json();
  savePublicSession(data);
  return data;
}
