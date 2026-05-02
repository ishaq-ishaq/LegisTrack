"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { Assembly } from "@/lib/api";
import { useApi, useStoredUser } from "./_hooks";

const NAV = [
  { section: "Main" },
  { id: "dash", label: "Dashboard", icon: "pie" },
  { section: "Legislative" },
  { id: "bills", label: "Bills", icon: "doc" },
  { id: "motions", label: "Motions", icon: "gavel" },
  { id: "members", label: "Members", icon: "users" },
  { id: "committees", label: "Committees", icon: "users" },
  { id: "hearings", label: "Public hearings", icon: "calendar" },
  { id: "sessions", label: "Plenary sessions", icon: "calendar" },
  { id: "constituentMessages", label: "Constituent messages", icon: "bell" },
  { section: "Reference Data" },
  { id: "assemblies", label: "Assemblies", icon: "building" },
  { id: "parties", label: "Parties", icon: "doc" },
  { id: "constituencies", label: "Constituencies / LGAs", icon: "pin" },
  { id: "houseRoles", label: "House roles", icon: "gavel" },
  { section: "Files & System" },
  { id: "documents", label: "Documents", icon: "download" },
  { id: "publicUsers", label: "Public users", icon: "user" },
  { id: "users", label: "Users & roles", icon: "shield" },
  { id: "audit", label: "Audit logs", icon: "clock" },
];

export function Sidebar({ active, setActive, onLogout, onAssemblyChange }: {
  active: string; setActive: (v: string) => void; onLogout: () => void; onAssemblyChange: () => void;
}) {
  const api = useApi();
  const user = useStoredUser();
  const [assemblies, setAssemblies] = useState<Assembly[]>([]);
  const [selected, setSelected] = useState("");
  const initials = user?.name ? user.name.split(" ").map((p: string) => p[0]).slice(0, 2).join("").toUpperCase() : "?";

  useEffect(() => {
    api("/admin/assemblies").then((data: Assembly[]) => {
      setAssemblies(data);
      const stored = localStorage.getItem("legistrack_admin_assembly");
      const activeAssembly = data.find((a) => a.id === stored) || data.find((a) => a.isCurrent) || data[0];
      if (activeAssembly) {
        localStorage.setItem("legistrack_admin_assembly", activeAssembly.id);
        setSelected(activeAssembly.id);
      }
    }).catch(() => {});
  }, [api]);

  function changeAssembly(id: string) {
    localStorage.setItem("legistrack_admin_assembly", id);
    setSelected(id);
    onAssemblyChange();
  }

  return (
    <aside className="ad-side">
      <div className="ad-brand">
        <img src="/ktsha.png" alt=""/>
        <div className="ad-brand-text">
          <div className="ad-brand-name">LegisTrack</div>
          <div className="ad-brand-sub">Admin Console</div>
        </div>
      </div>

      {!!assemblies.length && (
        <div style={{ padding: "0 12px 12px" }}>
          <select
            value={selected}
            onChange={(event) => changeAssembly(event.target.value)}
            title="Selected assembly"
            style={{ width: "100%", height: 36, borderRadius: 8, border: "1px solid var(--line)", background: "var(--surface-2)", color: "var(--ink-700)", padding: "0 10px", fontSize: 13 }}
          >
            {assemblies.map((assembly) => <option key={assembly.id} value={assembly.id}>{assembly.name}</option>)}
          </select>
        </div>
      )}

      <nav className="ad-nav">
        {NAV.map((item, i) => {
          if ("section" in item) return <div key={i} className="ad-nav-section">{item.section}</div>;
          return (
            <button key={item.id} className={`ad-nav-i ${active === item.id ? "on" : ""}`} onClick={() => setActive(item.id!)}>
              <span className="nav-icon"><Icon name={item.icon!} size={15}/></span>
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="ad-user">
        <div className="avatar" style={{ background: "var(--gold-500)", color: "#2B2106", flexShrink: 0 }}>{initials}</div>
        <div className="ad-user-info">
          <div className="ad-user-name">{user?.name || "Unknown"}</div>
          <div className="ad-user-role">
            {user?.role === "ADMIN" ? "Administrator" : user?.role === "COMMITTEE_CLERK" ? "Committee Clerk" : "Clerk"}
          </div>
        </div>
        <button className="icon-btn" title="Sign out" style={{ border: "none", background: "transparent", color: "#9FB8A7", flexShrink: 0 }} onClick={onLogout}>
          <Icon name="logout" size={15}/>
        </button>
      </div>
    </aside>
  );
}
