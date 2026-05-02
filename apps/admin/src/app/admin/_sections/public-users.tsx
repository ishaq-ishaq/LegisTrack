"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon, Status } from "@/components/klip-chrome";
import { dateLabel } from "@/lib/api";
import { useApi } from "../_hooks";
import { useToast } from "../_toast";
import { EmptyState, SectionHead } from "../_shared";

export function PublicUsersSection() {
  const api = useApi();
  const toast = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState("");

  const load = useCallback(() => {
    api("/admin/public-accounts").then(setUsers).catch(() => {});
  }, [api]);

  useEffect(() => { load(); }, [load]);

  async function toggle(user: any) {
    const next = !user.isActive;
    if (!confirm(`${next ? "Reactivate" : "Suspend"} ${user.name}?`)) return;
    try {
      await api(`/admin/public-accounts/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: next })
      });
      toast(next ? "Public user reactivated" : "Public user suspended");
      load();
    } catch (e: any) {
      toast(e.message || "Status update failed", false);
    }
  }

  async function remove(user: any) {
    if (!confirm(`Delete public user "${user.name}" and all related subscriptions/messages? This cannot be undone.`)) return;
    try {
      await api(`/admin/public-accounts/${user.id}`, { method: "DELETE" });
      toast("Public user deleted");
      load();
    } catch (e: any) {
      toast(e.message || "Delete failed", false);
    }
  }

  const filtered = users.filter(user => {
    const haystack = [
      user.name,
      user.email,
      user.lga?.name,
      user.ward?.name,
      user.pollingUnit?.name,
      user.pollingUnit?.code
    ].filter(Boolean).join(" ").toLowerCase();
    return !q || haystack.includes(q.toLowerCase());
  });

  return (
    <>
      <SectionHead eyebrow="Constituent accounts" title="Public Users"/>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 260px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search public users, LGA, ward or polling unit..."/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} user{filtered.length === 1 ? "" : "s"}</span>
        </div>
        <table className="tbl">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Location</th>
              <th>Activity</th>
              <th>Account</th>
              <th>Joined</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(user => {
              const subscriptionCount = (user._count?.subscriptions || 0) + (user._count?.memberSubscriptions || 0) + (user._count?.committeeSubscriptions || 0);
              return (
                <tr key={user.id} className="row" style={{ opacity: user.isActive ? 1 : 0.58 }}>
                  <td style={{ fontWeight: 600 }}>{user.name}</td>
                  <td className="mono" style={{ fontSize: 12.5 }}>{user.email}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{user.lga?.name || "No LGA"}</div>
                    <div style={{ fontSize: 12, color: "var(--ink-500)", marginTop: 2 }}>
                      {user.ward?.name || "No ward"} · {user.pollingUnit ? `${user.pollingUnit.code} ${user.pollingUnit.name}` : "No polling unit"}
                    </div>
                  </td>
                  <td style={{ fontSize: 13 }}>
                    <div>{user._count?.messages || 0} message{user._count?.messages === 1 ? "" : "s"}</div>
                    <div style={{ color: "var(--ink-500)", fontSize: 12 }}>{subscriptionCount} subscription{subscriptionCount === 1 ? "" : "s"}</div>
                  </td>
                  <td><Status kind={user.isActive ? "passed" : "rejected"}>{user.isActive ? "Active" : "Suspended"}</Status></td>
                  <td className="mono" style={{ fontSize: 12 }}>{dateLabel(user.createdAt)}</td>
                  <td>
                    <div className="row-actions">
                      <button className={`act-btn ${user.isActive ? "danger" : ""}`} onClick={() => toggle(user)}>
                        {user.isActive ? "Suspend" : "Reactivate"}
                      </button>
                      <button className="act-btn danger" onClick={() => remove(user)}><Icon name="trash" size={13}/> Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!filtered.length && <tr><td colSpan={7}><EmptyState icon="user" message="No public users found."/></td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
