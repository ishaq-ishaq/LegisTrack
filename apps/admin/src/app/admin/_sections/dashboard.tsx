"use client";

import { Icon } from "@/components/klip-chrome";
import { dateLabel } from "@/lib/api";
import { useStoredUser } from "../_hooks";
import { SectionHead } from "../_shared";

const ACTION_COLORS: Record<string, string> = {
  CREATE: "var(--ok)",
  UPDATE: "var(--info)",
  DELETE: "var(--err)",
  PUBLISH: "var(--gold-600)",
  STAGE: "var(--green-700)",
};

const ACTION_BG: Record<string, string> = {
  CREATE: "var(--ok-bg)",
  UPDATE: "var(--info-bg)",
  DELETE: "var(--err-bg)",
  PUBLISH: "var(--gold-100)",
  STAGE: "var(--green-50)",
};

function ActionBadge({ action }: { action: string }) {
  const verb = action?.split(" ")[0]?.toUpperCase() || "ACTION";
  const color = ACTION_COLORS[verb] || "var(--muted)";
  const bg = ACTION_BG[verb] || "var(--muted-bg)";
  return (
    <span style={{ display: "inline-flex", alignItems: "center", padding: "2px 7px", borderRadius: 999, background: bg, color, fontSize: 11, fontWeight: 700, letterSpacing: ".04em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
      {action}
    </span>
  );
}

export function Dashboard({ overview, auditLogs, setActive }: {
  overview: any; auditLogs: any[]; setActive: (v: string) => void;
}) {
  const user = useStoredUser();
  const today = new Date().toLocaleDateString("en-NG", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  const kpis = [
    { n: overview?.bills,       label: "Total Bills",       sub: "All records",        icon: "doc",      warn: false, link: "bills" },
    { n: overview?.draftBills,  label: "Awaiting Review",   sub: "Draft bills",        icon: "clock",    warn: true,  link: "bills" },
    { n: overview?.motions,     label: "Motions",           sub: "All records",        icon: "gavel",    warn: false, link: "motions" },
    { n: overview?.members,     label: "Members",           sub: "Member directory",   icon: "users",    warn: false, link: "members" },
    { n: overview?.committees,  label: "Committees",        sub: "Active committees",  icon: "users",    warn: false, link: "committees" },
    { n: overview?.sessions,    label: "Plenary Sessions",  sub: "Sitting records",    icon: "calendar", warn: false, link: "sessions" },
    { n: overview?.documents,   label: "Documents",         sub: "Uploaded files",     icon: "download", warn: false, link: "documents" },
  ];

  const quickActions = [
    { section: "Legislative", items: [
      { label: "Add a new bill",       icon: "doc",      to: "bills" },
      { label: "Record a motion",      icon: "gavel",    to: "motions" },
      { label: "Log plenary session",  icon: "calendar", to: "sessions" },
    ]},
    { section: "People & Committees", items: [
      { label: "Add assembly member",  icon: "users",    to: "members" },
      { label: "Create committee",     icon: "users",    to: "committees" },
      { label: "Upload document",      icon: "download", to: "documents" },
    ]},
  ];

  return (
    <>
      <SectionHead
        eyebrow={today}
        title={`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`}
        actions={<>
          <button className="btn btn-ghost" onClick={() => setActive("bills")}><Icon name="doc" size={14}/> New bill</button>
          <button className="btn btn-primary" onClick={() => setActive("motions")}><Icon name="plus" size={14}/> New motion</button>
        </>}
      />

      <div className="ad-kpis">
        {kpis.map(k => (
          <button
            key={k.label}
            className={`card ad-kpi${k.warn ? " ad-kpi--warn" : ""}`}
            onClick={() => setActive(k.link)}
            title={`Go to ${k.label}`}
          >
            <div className="ad-kpi-icon" style={{
              background: k.warn ? "var(--warn-bg)" : "var(--green-25)",
              color: k.warn ? "var(--warn)" : "var(--green-700)"
            }}>
              <Icon name={k.icon} size={16}/>
            </div>
            <div className={`ad-kpi-n${k.warn ? " warn" : ""}`}>
              {k.n == null ? "—" : Number(k.n).toLocaleString("en-NG")}
            </div>
            <div className="ad-kpi-label">{k.label}</div>
            <div className="ad-kpi-sub">{k.sub}</div>
          </button>
        ))}
      </div>

      <div className="ad-grid-2">
        <div className="card">
          <div className="bd-section-head">
            <h2 className="serif" style={{ fontSize: 16 }}>Recent activity</h2>
            <button className="act-btn" onClick={() => setActive("audit")}>View all →</button>
          </div>
          {auditLogs.length > 0 ? (
            <table className="tbl">
              <thead>
                <tr><th>Action</th><th>Entity</th><th>Actor</th><th>When</th></tr>
              </thead>
              <tbody>
                {auditLogs.slice(0, 7).map((log, i) => (
                  <tr key={i}>
                    <td><ActionBadge action={`${log.action} ${log.entityType}`}/></td>
                    <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{log.entityId?.slice(0, 10) || "—"}</td>
                    <td style={{ fontSize: 13 }}>{log.actor?.name || "System"}</td>
                    <td className="mono" style={{ fontSize: 12, color: "var(--ink-400)" }}>{dateLabel(log.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="ad-empty"><p>No audit logs yet</p></div>
          )}
        </div>

        <div className="card" style={{ padding: 20 }}>
          {quickActions.map(group => (
            <div key={group.section} className="ad-qa-group">
              <div className="ttl-xs" style={{ marginBottom: 8 }}>{group.section}</div>
              {group.items.map(a => (
                <button
                  key={a.to}
                  className="ad-qa-btn"
                  onClick={() => setActive(a.to)}
                >
                  <span className="ad-qa-icon"><Icon name={a.icon} size={14}/></span>
                  {a.label}
                  <span style={{ marginLeft: "auto", opacity: .4, display: "flex" }}><Icon name="arrow" size={12}/></span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
