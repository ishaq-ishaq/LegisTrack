"use client";

import { Icon } from "@/components/klip-chrome";
import { dateLabel } from "@/lib/api";
import { useStoredUser } from "../_hooks";
import { SectionHead } from "../_shared";

export function Dashboard({ overview, auditLogs, setActive }: {
  overview: any; auditLogs: any[]; setActive: (v: string) => void;
}) {
  const user = useStoredUser();
  const kpis = [
    { n: overview?.bills, label: "Total bills", sub: "All records", icon: "doc", warn: false },
    { n: overview?.draftBills, label: "Awaiting review", sub: "Draft bills", icon: "clock", warn: true },
    { n: overview?.motions, label: "Motions", sub: "All records", icon: "gavel", warn: false },
    { n: overview?.members, label: "Members", sub: "Member directory", icon: "users", warn: false },
    { n: overview?.committees, label: "Committees", sub: "Active committees", icon: "users", warn: false },
    { n: overview?.sessions, label: "Plenary sessions", sub: "Sitting records", icon: "calendar", warn: false },
    { n: overview?.documents, label: "Documents", sub: "Uploaded files", icon: "download", warn: false },
  ];

  return (
    <>
      <SectionHead
        eyebrow="Overview"
        title={`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        actions={<>
          <button className="btn btn-ghost" onClick={() => setActive("bills")}><Icon name="doc" size={14}/> New bill</button>
          <button className="btn btn-primary" onClick={() => setActive("motions")}><Icon name="plus" size={14}/> New motion</button>
        </>}
      />

      <div className="ad-kpis">
        {kpis.map(k => (
          <div key={k.label} className="card ad-kpi">
            <div className="ad-kpi-icon" style={{ background: k.warn ? "var(--warn-bg)" : "var(--green-25)", color: k.warn ? "var(--warn)" : "var(--green-700)" }}>
              <Icon name={k.icon} size={15}/>
            </div>
            <div className={`ad-kpi-n${k.warn ? " warn" : ""}`}>
              {k.n == null ? "—" : Number(k.n).toLocaleString("en-NG")}
            </div>
            <div className="ad-kpi-label">{k.label}</div>
            <div style={{ fontSize: 11.5, color: k.warn ? "var(--warn)" : "var(--ink-400)", marginTop: 2 }}>{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="ad-grid-2">
        <div className="card">
          <div className="bd-section-head">
            <h2 className="serif" style={{ fontSize: 16 }}>Recent activity</h2>
            <button className="act-btn" onClick={() => setActive("audit")}>View all →</button>
          </div>
          <table className="tbl">
            <thead>
              <tr><th>Action</th><th>Entity</th><th>Actor</th><th>When</th></tr>
            </thead>
            <tbody>
              {auditLogs.slice(0, 7).map((log, i) => (
                <tr key={i}>
                  <td style={{ fontSize: 13 }}>{log.action} {log.entityType}</td>
                  <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{log.entityId?.slice(0, 12) || "—"}</td>
                  <td style={{ fontSize: 13 }}>{log.actor?.name || "System"}</td>
                  <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{dateLabel(log.createdAt)}</td>
                </tr>
              ))}
              {!auditLogs.length && (
                <tr><td colSpan={4}><div className="ad-empty"><p>No audit logs yet</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="card" style={{ padding: 20 }}>
          <div className="ttl-xs" style={{ marginBottom: 14 }}>Quick actions</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {[
              { label: "Add a new bill", icon: "doc", to: "bills" },
              { label: "Record a motion", icon: "gavel", to: "motions" },
              { label: "Add assembly member", icon: "users", to: "members" },
              { label: "Create committee", icon: "users", to: "committees" },
              { label: "Log plenary session", icon: "calendar", to: "sessions" },
              { label: "Upload document", icon: "download", to: "documents" },
            ].map(a => (
              <button key={a.to} className="btn btn-ghost" style={{ justifyContent: "flex-start", gap: 10, padding: "9px 12px" }} onClick={() => setActive(a.to)}>
                <Icon name={a.icon} size={15}/> {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
