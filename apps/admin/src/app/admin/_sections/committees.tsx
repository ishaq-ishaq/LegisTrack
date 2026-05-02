"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { dateLabel } from "@/lib/api";
import { useApi } from "../_hooks";
import { useToast } from "../_toast";
import { Drawer } from "../_drawer";
import { Field, PubToggle, SectionHead, EmptyState, DrawerFooter } from "../_shared";

function CommitteeForm({ committee, onSave, onClose }: { committee?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [members, setMembers] = useState<any[]>([]);
  const [f, setF] = useState({
    name: committee?.name ?? "",
    mandate: committee?.mandate ?? "",
    chairId: committee?.chairId ?? "",
    publicationStatus: committee?.publicationStatus ?? "PUBLISHED"
  });
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  useEffect(() => {
    api("/admin/members").then((data: any[]) => setMembers(data)).catch(() => {});
  }, []); // eslint-disable-line

  async function save() {
    if (!f.name.trim()) { toast("Committee name is required", false); return; }
    setSaving(true);
    try {
      if (committee) {
        await api(`/admin/committees/${committee.id}`, { method: "PATCH", body: JSON.stringify(f) });
        toast("Committee updated");
      } else {
        await api("/admin/committees", { method: "POST", body: JSON.stringify(f) });
        toast("Committee created");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <Field label="Committee name" span>
        <input value={f.name} onChange={e => s("name", e.target.value)} minLength={2} maxLength={160} required placeholder="Health & Social Welfare"/>
      </Field>
      <Field label="Mandate" span>
        <textarea rows={3} value={f.mandate} onChange={e => s("mandate", e.target.value)} maxLength={2000} placeholder="Oversight mandate and legislative responsibilities"/>
      </Field>
      <Field label="Chairperson" span>
        <select value={f.chairId} onChange={e => s("chairId", e.target.value)}>
          <option value="">— Not yet assigned —</option>
          {members.map(m => <option key={m.id} value={m.id}>{m.title ? `${m.title} ` : ""}{m.fullName}</option>)}
        </select>
      </Field>
      <Field label="Publication status" span>
        <select value={f.publicationStatus} onChange={e => s("publicationStatus", e.target.value)}>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
        </select>
      </Field>
      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={committee ? "Save changes" : "Create committee"}/>
    </>
  );
}

export function CommitteesSection() {
  const api = useApi(); const toast = useToast();
  const [committees, setCommittees] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; committee?: any }>({ open: false });

  const load = useCallback(() => api("/admin/committees").then(setCommittees).catch(() => {}), [api]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    api("/admin/members").then((data: any[]) => setMembers(data)).catch(() => {});
  }, []); // eslint-disable-line

  const memberName = (id?: string) => {
    if (!id) return "—";
    const m = members.find(m => m.id === id);
    return m ? `${m.title ? `${m.title} ` : ""}${m.fullName}` : "—";
  };

  async function deleteCommittee(c: any) {
    if (!confirm(`Delete committee "${c.name}"?`)) return;
    try { await api(`/admin/committees/${c.id}`, { method: "DELETE" }); toast("Committee deleted"); load(); }
    catch (e: any) { toast(e.message, false); }
  }

  const filtered = committees.filter(c => !q || c.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <SectionHead eyebrow="Committees" title="Committees"
        actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> New committee</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search committees…"/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} committee{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Name</th><th>Chairperson</th><th>Mandate</th><th>Status</th><th>Updated</th><th></th></tr></thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="row">
                <td style={{ fontWeight: 500, whiteSpace: "nowrap" }}>{c.name}</td>
                <td style={{ fontSize: 13 }}>{memberName(c.chairId)}</td>
                <td style={{ fontSize: 13, maxWidth: 260, color: "var(--ink-500)" }}>
                  <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.mandate || "—"}</div>
                </td>
                <td><PubToggle status={c.publicationStatus} onClick={async () => {
                  const newStatus = c.publicationStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
                  try {
                    await api(`/admin/committees/${c.id}`, { method: "PATCH", body: JSON.stringify({ name: c.name, mandate: c.mandate, chairId: c.chairId, publicationStatus: newStatus }) });
                    toast(newStatus === "PUBLISHED" ? "Published" : "Set to draft"); load();
                  } catch (e: any) { toast(e.message, false); }
                }}/></td>
                <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{dateLabel(c.updatedAt)}</td>
                <td>
                  <div className="row-actions">
                    <button className="act-btn" onClick={() => setDrawer({ open: true, committee: c })}><Icon name="pencil" size={13}/> Edit</button>
                    <button className="act-btn danger" onClick={() => deleteCommittee(c)}><Icon name="trash" size={13}/> Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={6}><EmptyState icon="users" message="No committees yet."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.committee ? "Edit committee" : "New committee"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <CommitteeForm committee={drawer.committee} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
    </>
  );
}
