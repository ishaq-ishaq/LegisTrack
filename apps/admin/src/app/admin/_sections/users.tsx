"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { dateLabel } from "@/lib/api";
import { useApi } from "../_hooks";
import { useToast } from "../_toast";
import { Drawer } from "../_drawer";
import { Field, FormGrid, SectionHead, EmptyState, DrawerFooter } from "../_shared";

function UserForm({ user, onSave, onClose }: { user?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState({
    name: user?.name ?? "",
    email: user?.email ?? "",
    password: "",
    role: user?.role ?? "CLERK",
    isActive: user?.isActive ?? true
  });
  const s = (k: string, v: any) => setF(p => ({ ...p, [k]: v }));

  async function save() {
    if (!f.name.trim() || !f.email.trim()) { toast("Name and email are required", false); return; }
    if (!user && !f.password) { toast("Password is required for new users", false); return; }
    setSaving(true);
    try {
      const body: any = { name: f.name, email: f.email, role: f.role, isActive: f.isActive };
      if (f.password) body.password = f.password;
      if (user) {
        await api(`/admin/users/${user.id}`, { method: "PATCH", body: JSON.stringify(body) });
        toast("User updated");
      } else {
        await api("/admin/users", { method: "POST", body: JSON.stringify(body) });
        toast("User created");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <Field label="Full name" span>
        <input value={f.name} onChange={e => s("name", e.target.value)} minLength={2} maxLength={120} required placeholder="Salihu Adamu"/>
      </Field>
      <Field label="Email address" span>
        <input type="email" value={f.email} onChange={e => s("email", e.target.value)} maxLength={160} required placeholder="user@ktlegistrack.local"/>
      </Field>
      <Field label={user ? "New password (leave blank to keep)" : "Password"} span>
        <input type="password" value={f.password} onChange={e => s("password", e.target.value)} minLength={8} maxLength={128} placeholder="••••••••" autoComplete="new-password"/>
      </Field>
      <FormGrid>
        <Field label="Role">
          <select value={f.role} onChange={e => s("role", e.target.value)}>
            <option value="CLERK">Clerk</option>
            <option value="COMMITTEE_CLERK">Committee Clerk</option>
            <option value="ADMIN">Admin</option>
          </select>
        </Field>
        <Field label="Account status">
          <select value={String(f.isActive)} onChange={e => s("isActive", e.target.value === "true")}>
            <option value="true">Active</option>
            <option value="false">Deactivated</option>
          </select>
        </Field>
      </FormGrid>
      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={user ? "Save changes" : "Create user"}/>
    </>
  );
}

const ROLE_BADGE: Record<string, string> = { ADMIN: "b-assented", CLERK: "b-committee", COMMITTEE_CLERK: "b-pending" };
const ROLE_LABEL: Record<string, string> = { ADMIN: "Admin", CLERK: "Clerk", COMMITTEE_CLERK: "Committee Clerk" };

export function UsersSection() {
  const api = useApi(); const toast = useToast();
  const [users, setUsers] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; user?: any }>({ open: false });

  const load = useCallback(() => api("/admin/users").then(setUsers).catch(() => {}), [api]);
  useEffect(() => { load(); }, [load]);

  async function deactivate(user: any) {
    if (!confirm(`${user.isActive ? "Deactivate" : "Reactivate"} ${user.name}?`)) return;
    try {
      await api(`/admin/users/${user.id}`, { method: "PATCH", body: JSON.stringify({ name: user.name, email: user.email, role: user.role, isActive: !user.isActive }) });
      toast(user.isActive ? "User deactivated" : "User reactivated"); load();
    } catch (e: any) { toast(e.message, false); }
  }

  const filtered = users.filter(u => !q || u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <SectionHead eyebrow="Access control" title="Users & Roles"
        actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> New user</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search users…"/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} user{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Account</th><th>Updated</th><th></th></tr></thead>
          <tbody>
            {filtered.map(u => (
              <tr key={u.id} className="row" style={{ opacity: u.isActive ? 1 : 0.55 }}>
                <td style={{ fontWeight: 500 }}>{u.name}</td>
                <td className="mono" style={{ fontSize: 12.5 }}>{u.email}</td>
                <td><span className={`badge ${ROLE_BADGE[u.role] || "b-draft"}`}>{ROLE_LABEL[u.role] || u.role}</span></td>
                <td><span className={`badge ${u.isActive ? "b-passed" : "b-rejected"}`}>{u.isActive ? "Active" : "Deactivated"}</span></td>
                <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{dateLabel(u.updatedAt)}</td>
                <td>
                  <div className="row-actions">
                    <button className="act-btn" onClick={() => setDrawer({ open: true, user: u })}><Icon name="pencil" size={13}/> Edit</button>
                    <button className={`act-btn ${u.isActive ? "danger" : ""}`} onClick={() => deactivate(u)}>
                      {u.isActive ? "Deactivate" : "Reactivate"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={6}><EmptyState icon="user" message="No users found."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.user ? "Edit user" : "New user"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <UserForm user={drawer.user} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
    </>
  );
}
