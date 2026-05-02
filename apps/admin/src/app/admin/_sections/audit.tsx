"use client";

import { useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { dateLabel } from "@/lib/api";
import { SectionHead, EmptyState } from "../_shared";

const ACTION_BADGE: Record<string, string> = { CREATE: "b-passed", UPDATE: "b-committee", DELETE: "b-rejected", UPLOAD: "b-pending" };

export function AuditSection({ logs }: { logs: any[] }) {
  const [q, setQ] = useState("");
  const filtered = logs.filter(l => !q ||
    (l.actor?.name || "").toLowerCase().includes(q.toLowerCase()) ||
    l.action.toLowerCase().includes(q.toLowerCase()) ||
    l.entityType.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <>
      <SectionHead eyebrow="Security" title="Audit Logs"
        actions={<button className="btn btn-ghost"><Icon name="download" size={14}/> Export logs</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Filter by actor, action or entity…"/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} entries</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Timestamp</th><th>Actor</th><th>Role</th><th>Action</th><th>Entity type</th><th>Entity ID</th></tr></thead>
          <tbody>
            {filtered.map((log, i) => (
              <tr key={i} className="row">
                <td className="mono" style={{ fontSize: 12, whiteSpace: "nowrap" }}>{dateLabel(log.createdAt)}</td>
                <td style={{ fontSize: 13 }}>{log.actor?.name || <span style={{ color: "var(--ink-400)" }}>System</span>}</td>
                <td>{log.actor?.role ? <span className="badge b-draft" style={{ fontSize: 11 }}>{log.actor.role}</span> : "—"}</td>
                <td><span className={`badge ${ACTION_BADGE[log.action] || "b-draft"}`}>{log.action}</span></td>
                <td style={{ fontSize: 13 }}>{log.entityType}</td>
                <td className="mono" style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{log.entityId?.slice(0, 20) || "—"}</td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={6}><EmptyState icon="clock" message="No audit entries yet."/></td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
