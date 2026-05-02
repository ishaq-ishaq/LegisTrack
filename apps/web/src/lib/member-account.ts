"use client";

import { API_URL } from "./api";

const TOKEN_KEY = "legistrack_member_token";
const USER_KEY = "legistrack_member_user";
export const MEMBER_SESSION_EVENT = "legistrack-member-session";

export type MemberUser = {
  id: string;
  memberId: string;
  name: string;
  email: string;
  role: string;
  member?: any;
};

export function getMemberToken() {
  return typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
}

export function getMemberUser(): MemberUser | null {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(USER_KEY) || "null"); } catch { return null; }
}

export function saveMemberSession(data: { accessToken: string; user: MemberUser }) {
  localStorage.removeItem("legistrack_public_token");
  localStorage.removeItem("legistrack_public_user");
  localStorage.setItem(TOKEN_KEY, data.accessToken);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  window.dispatchEvent(new Event(MEMBER_SESSION_EVENT));
  window.dispatchEvent(new Event("legistrack-public-session"));
}

export function clearMemberSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event(MEMBER_SESSION_EVENT));
}

export async function memberAuth(body: Record<string, string>) {
  const response = await fetch(`${API_URL}/auth/member/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.message || "Authentication failed");
  }
  const data = await response.json();
  saveMemberSession(data);
  return data;
}

export async function memberFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getMemberToken();
  if (!token) throw new Error("Please sign in first");
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers as Record<string, string> | undefined)
    }
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) clearMemberSession();
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Request failed: ${response.status}`);
  }
  return response.status === 204 ? null as T : response.json();
}
