"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { TopStrip } from "@/components/klip-chrome";
import { API_URL } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);

    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password")
      })
    });

    setLoading(false);

    if (!response.ok) {
      setError("Invalid email or password. Please try again.");
      return;
    }

    const data = await response.json();
    localStorage.setItem("legistrack_token", data.accessToken);
    localStorage.setItem("legistrack_user", JSON.stringify(data.user));
    router.push("/admin");
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--paper)" }}>
      <TopStrip/>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 24px" }}>
        <div style={{ width: "100%", maxWidth: 420 }}>

          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <img src="/ktsha.png" alt="Katsina State Seal" style={{ width: 56, height: 56, objectFit: "contain", marginBottom: 16 }}/>
            <div className="ttl-xs" style={{ marginBottom: 8 }}>Staff Access</div>
            <h1 className="serif" style={{ fontSize: 30, color: "var(--green-900)", margin: 0, letterSpacing: "-0.02em" }}>
              Sign in to LegisTrack
            </h1>
            <p style={{ fontSize: 13.5, color: "var(--ink-500)", marginTop: 10, lineHeight: 1.5 }}>
              Internal administrative portal — authorised staff only.
            </p>
          </div>

          <form onSubmit={submit} className="card" style={{ padding: "28px 28px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="ad-field">
              <label>Email address</label>
              <input
                name="email"
                type="email"
                placeholder="you@ktlegistrack.local"
                required
                autoComplete="email"
              />
            </div>

            <div className="ad-field">
              <label>Password</label>
              <input
                name="password"
                type="password"
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <div style={{
                padding: "10px 14px",
                background: "var(--err-bg)",
                color: "var(--err)",
                borderRadius: 8,
                fontSize: 13.5,
                fontWeight: 500,
                border: "1px solid rgba(138,36,32,.15)"
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: "100%", padding: "13px", fontSize: 15, marginTop: 4, opacity: loading ? 0.7 : 1 }}
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: "var(--ink-400)" }}>
            <Link href={process.env.NEXT_PUBLIC_WEB_URL || "http://localhost:3000"} style={{ color: "var(--green-700)", fontWeight: 500 }}>
              ← Back to public portal
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
