"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon, Status } from "@/components/klip-chrome";
import { dateLabel } from "@/lib/api";
import { useApi } from "../_hooks";
import { useToast } from "../_toast";
import { Drawer } from "../_drawer";
import { EmptyState, Field, FormGrid, SectionHead, DrawerFooter } from "../_shared";

const statusLabel = (status?: string) => (status || "NEW").toLowerCase().replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

function MemberAccountForm({ account, members, onSave, onClose }: { account?: any; members: any[]; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState({
    memberId: account?.memberId ?? "",
    email: account?.email ?? "",
    password: "",
    isActive: account?.isActive ?? true
  });
  const s = (k: string, v: any) => setF(p => ({ ...p, [k]: v }));

  async function save() {
    if (!account && !f.memberId) { toast("Select a member", false); return; }
    if (!f.email.trim()) { toast("Email is required", false); return; }
    if (!account && !f.password) { toast("Password is required", false); return; }
    setSaving(true);
    try {
      const body: any = { email: f.email, isActive: f.isActive };
      if (!account) body.memberId = f.memberId;
      if (f.password) body.password = f.password;
      if (account) await api(`/admin/member-accounts/${account.id}`, { method: "PATCH", body: JSON.stringify(body) });
      else await api("/admin/member-accounts", { method: "POST", body: JSON.stringify(body) });
      toast(account ? "Member account updated" : "Member account created");
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      {!account && (
        <Field label="Member" span>
          <select value={f.memberId} onChange={e => s("memberId", e.target.value)}>
            <option value="">Select member</option>
            {members.map(member => <option key={member.id} value={member.id}>{member.title ? `${member.title} ` : ""}{member.fullName} · {member.constituency}</option>)}
          </select>
        </Field>
      )}
      <Field label="Email address" span>
        <input value={f.email} onChange={e => s("email", e.target.value)} type="email" maxLength={160} required placeholder="member@ktlegistrack.local"/>
      </Field>
      <Field label={account ? "New password (leave blank to keep)" : "Password"} span>
        <input value={f.password} onChange={e => s("password", e.target.value)} type="password" minLength={8} maxLength={128} autoComplete="new-password"/>
      </Field>
      <FormGrid>
        <Field label="Account status">
          <select value={String(f.isActive)} onChange={e => s("isActive", e.target.value === "true")}>
            <option value="true">Active</option>
            <option value="false">Deactivated</option>
          </select>
        </Field>
      </FormGrid>
      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={account ? "Save changes" : "Create account"}/>
    </>
  );
}

function MessageDrawer({ message, members, onRefresh, onClose }: { message: any; members: any[]; onRefresh: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [memberId, setMemberId] = useState(message.memberId);
  const [status, setStatus] = useState(message.status);
  const [reply, setReply] = useState("");

  async function saveRouting() {
    try {
      await api(`/admin/constituent-messages/${message.id}`, {
        method: "PATCH",
        body: JSON.stringify({ memberId, status })
      });
      toast("Message updated");
      onRefresh();
    } catch (e: any) { toast(e.message || "Update failed", false); }
  }

  async function sendReply() {
    if (!reply.trim()) return;
    try {
      await api(`/admin/constituent-messages/${message.id}/replies`, {
        method: "POST",
        body: JSON.stringify({ body: reply })
      });
      toast("Reply sent");
      setReply("");
      onRefresh();
    } catch (e: any) { toast(e.message || "Reply failed", false); }
  }

  return (
    <>
      <FormGrid>
        <Field label="Assigned member">
          <select value={memberId} onChange={e => setMemberId(e.target.value)}>
            {members.map(member => <option key={member.id} value={member.id}>{member.title ? `${member.title} ` : ""}{member.fullName} · {member.constituency}</option>)}
          </select>
        </Field>
        <Field label="Status">
          <select value={status} onChange={e => setStatus(e.target.value)}>
            <option value="NEW">New</option>
            <option value="OPEN">Open</option>
            <option value="RESPONDED">Responded</option>
            <option value="CLOSED">Closed</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </Field>
      </FormGrid>
      <div className="ad-field" style={{ marginTop: 14 }}>
        <label>Conversation</label>
        <div style={{ display: "grid", gap: 10 }}>
          <div className="ud-thread-bubble" style={{ maxWidth: "100%" }}>
            <strong>{message.account?.name}</strong>
            <p>{message.body}</p>
            <small>{dateLabel(message.createdAt)}</small>
          </div>
          {message.replies?.map((item: any) => (
            <div key={item.id} className={`ud-thread-bubble ${item.authorType !== "PUBLIC_ACCOUNT" ? "mine" : ""}`} style={{ maxWidth: "100%" }}>
              <strong>{item.publicAccount?.name || item.memberAccount?.member?.fullName || item.adminUser?.name || "Assembly"}</strong>
              <p>{item.body}</p>
              <small>{dateLabel(item.createdAt)}</small>
            </div>
          ))}
        </div>
      </div>
      <Field label="Admin reply" span>
        <textarea value={reply} onChange={e => setReply(e.target.value)} rows={4} maxLength={5000} placeholder="Optional reply to the constituent"/>
      </Field>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
        <button className="btn btn-ghost" onClick={onClose}>Close</button>
        <button className="btn btn-ghost" onClick={sendReply} disabled={!reply.trim()}><Icon name="bell" size={14}/> Send reply</button>
        <button className="btn btn-primary" onClick={saveRouting}>Save routing</button>
      </div>
    </>
  );
}

export function ConstituentMessagesSection() {
  const api = useApi();
  const [messages, setMessages] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [status, setStatus] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; message?: any; account?: any; mode?: "message" | "account" }>({ open: false });

  const load = useCallback(() => {
    Promise.all([
      api(`/admin/constituent-messages${status ? `?status=${status}` : ""}`).then(setMessages),
      api("/admin/members").then(setMembers),
      api("/admin/member-accounts").then(setAccounts).catch(() => [])
    ]).catch(() => {});
  }, [api, status]);

  useEffect(() => { load(); }, [load]);

  async function openMessage(message: any) {
    const detail = await api(`/admin/constituent-messages/${message.id}`);
    setDrawer({ open: true, mode: "message", message: detail });
  }

  return (
    <>
      <SectionHead
        eyebrow="Constituent engagement"
        title="Messages & Representative Accounts"
        actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true, mode: "account" })}><Icon name="plus" size={14}/> Member account</button>}
      />

      <div className="card" style={{ overflow: "hidden", marginBottom: 20 }}>
        <div className="ad-toolbar">
          <select value={status} onChange={e => setStatus(e.target.value)} style={{ minHeight: 34, border: "1px solid var(--line)", borderRadius: 6, padding: "0 10px" }}>
            <option value="">All message statuses</option>
            <option value="NEW">New</option>
            <option value="OPEN">Open</option>
            <option value="RESPONDED">Responded</option>
            <option value="CLOSED">Closed</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{messages.length} message{messages.length === 1 ? "" : "s"}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Subject</th><th>Constituent</th><th>Representative</th><th>Polling unit</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {messages.map(message => (
              <tr key={message.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{message.subject}</div>
                  <div className="mono" style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{dateLabel(message.updatedAt)}</div>
                </td>
                <td>{message.account?.name}<br/><span style={{ color: "var(--ink-500)", fontSize: 12 }}>{message.account?.email}</span></td>
                <td>{message.member?.title ? `${message.member.title} ` : ""}{message.member?.fullName}<br/><span style={{ color: "var(--ink-500)", fontSize: 12 }}>{message.member?.constituency}</span></td>
                <td>{message.lga?.name} / {message.ward?.name}<br/><span style={{ color: "var(--ink-500)", fontSize: 12 }}>{message.pollingUnit?.code} · {message.pollingUnit?.name}</span></td>
                <td><Status kind={message.status === "RESPONDED" ? "passed" : message.status === "CLOSED" ? "assented" : "pending"}>{statusLabel(message.status)}</Status></td>
                <td><button className="act-btn" onClick={() => openMessage(message)}><Icon name="eye" size={13}/> View</button></td>
              </tr>
            ))}
            {!messages.length && <tr><td colSpan={6}><EmptyState icon="bell" message="No constituent messages yet."/></td></tr>}
          </tbody>
        </table>
      </div>

      <div className="card" style={{ overflow: "hidden" }}>
        <div className="bd-section-head"><h2 className="serif" style={{ fontSize: 16 }}>Representative accounts</h2></div>
        <table className="tbl">
          <thead><tr><th>Member</th><th>Email</th><th>Status</th><th>Last login</th><th></th></tr></thead>
          <tbody>
            {accounts.map(account => (
              <tr key={account.id}>
                <td>{account.member?.title ? `${account.member.title} ` : ""}{account.member?.fullName}<br/><span style={{ color: "var(--ink-500)", fontSize: 12 }}>{account.member?.constituency}</span></td>
                <td className="mono" style={{ fontSize: 12.5 }}>{account.email}</td>
                <td><Status kind={account.isActive ? "passed" : "rejected"}>{account.isActive ? "Active" : "Deactivated"}</Status></td>
                <td className="mono" style={{ fontSize: 12 }}>{account.lastLoginAt ? dateLabel(account.lastLoginAt) : "Never"}</td>
                <td><button className="act-btn" onClick={() => setDrawer({ open: true, mode: "account", account })}><Icon name="pencil" size={13}/> Edit</button></td>
              </tr>
            ))}
            {!accounts.length && <tr><td colSpan={5}><EmptyState icon="user" message="No representative accounts created yet."/></td></tr>}
          </tbody>
        </table>
      </div>

      <Drawer
        title={drawer.mode === "message" ? "Constituent message" : drawer.account ? "Edit representative account" : "New representative account"}
        open={drawer.open}
        onClose={() => setDrawer({ open: false })}
      >
        {drawer.mode === "message" && drawer.message ? (
          <MessageDrawer message={drawer.message} members={members} onRefresh={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
        ) : (
          <MemberAccountForm account={drawer.account} members={members} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
        )}
      </Drawer>
    </>
  );
}
