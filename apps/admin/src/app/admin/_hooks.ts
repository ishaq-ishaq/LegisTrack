"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";

export function getToken() {
  return typeof window !== "undefined" ? localStorage.getItem("legistrack_token") : null;
}

export function getUser(): { id: string; name: string; email: string; role: string } | null {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem("legistrack_user") || "null"); } catch { return null; }
}

export function useStoredUser() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);

  useEffect(() => {
    setUser(getUser());
  }, []);

  return user;
}

export function getSelectedAssemblyId() {
  return typeof window !== "undefined" ? localStorage.getItem("legistrack_admin_assembly") : null;
}

function withAdminAssembly(path: string) {
  const assemblyId = getSelectedAssemblyId();
  if (!assemblyId) return path;
  if (
    path.startsWith("/admin/upload-image") ||
    path.startsWith("/admin/audit-logs") ||
    path.startsWith("/admin/assemblies") ||
    path.startsWith("/admin/parties") ||
    path.startsWith("/admin/constituencies") ||
    path.startsWith("/admin/houseRoles") ||
    path.startsWith("/admin/users")
  ) return path;
  return `${path}${path.includes("?") ? "&" : "?"}assemblyId=${encodeURIComponent(assemblyId)}`;
}

export function useApi() {
  const router = useRouter();
  return useCallback(async (path: string, init: RequestInit = {}) => {
    const token = getToken();
    if (!token) { router.push("/login"); throw new Error("Not authenticated"); }
    const isFormData = init.body instanceof FormData;
    const res = await fetch(`${API_URL}${withAdminAssembly(path)}`, {
      ...init,
      headers: {
        ...(!isFormData ? { "Content-Type": "application/json" } : {}),
        Authorization: `Bearer ${token}`,
        ...(init.headers as Record<string, string> | undefined)
      }
    });
    if (res.status === 401) { router.push("/login"); throw new Error("Session expired"); }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message || `Request failed: ${res.status}`);
    }
    return res.status === 204 ? null : res.json();
  }, [router]);
}
