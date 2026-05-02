"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { API_URL, dateLabel } from "@/lib/api";
import { useApi } from "../_hooks";
import { useToast } from "../_toast";
import { Drawer } from "../_drawer";
import { Field, FormGrid, PubToggle, SectionHead, EmptyState, DrawerFooter } from "../_shared";

const CM_ROLES = ["Chair", "Deputy Chair", "Member", "Secretary"];

const mediaSrc = (url: string) => url.startsWith("/") ? `${API_URL}${url}` : url;

function CommitteeMemberships({ memberId }: { memberId: string }) {
  const api = useApi();
  const toast = useToast();
  const [memberships, setMemberships] = useState<any[]>([]);
  const [committees, setCommittees] = useState<any[]>([]);
  const [adding, setAdding] = useState(false);
  const [sel, setSel] = useState({ committeeId: "", role: "Member" });

  const load = useCallback(() =>
    api(`/admin/committee-members?memberId=${memberId}`)
      .then((data: any) => setMemberships(Array.isArray(data) ? data : []))
      .catch(() => {}),
    [api, memberId]
  );

  useEffect(() => {
    load();
    api("/admin/committees").then((data: any[]) => setCommittees(data)).catch(() => {});
  }, []); // eslint-disable-line

  async function add() {
    if (!sel.committeeId) { toast("Select a committee", false); return; }
    try {
      await api("/admin/committee-members", {
        method: "POST",
        body: JSON.stringify({ committeeId: sel.committeeId, memberId, role: sel.role })
      });
      toast("Added to committee");
      setSel({ committeeId: "", role: "Member" });
      setAdding(false);
      load();
    } catch (e: any) { toast(e.message || "Failed to add", false); }
  }

  async function remove(id: string) {
    try {
      await api(`/admin/committee-members/${id}`, { method: "DELETE" });
      toast("Removed from committee"); load();
    } catch (e: any) { toast(e.message || "Failed", false); }
  }

  const assignedIds = new Set(memberships.map((m: any) => m.committeeId));
  const available = committees.filter(c => !assignedIds.has(c.id));

  return (
    <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--line-2)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div className="ttl-xs">Committee Memberships</div>
        {!adding && (
          <button className="btn btn-ghost" style={{ padding: "4px 10px", fontSize: 12 }} onClick={() => setAdding(true)}>
            <Icon name="plus" size={12}/> Add
          </button>
        )}
      </div>

      {adding && (
        <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
          <select
            value={sel.committeeId}
            onChange={e => setSel(p => ({ ...p, committeeId: e.target.value }))}
            style={{ flex: "1 1 160px", padding: "6px 10px", border: "1px solid var(--line)", borderRadius: 6, fontSize: 13 }}
          >
            <option value="">— Select committee —</option>
            {available.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select
            value={sel.role}
            onChange={e => setSel(p => ({ ...p, role: e.target.value }))}
            style={{ flex: "1 1 120px", padding: "6px 10px", border: "1px solid var(--line)", borderRadius: 6, fontSize: 13 }}
          >
            {CM_ROLES.map(r => <option key={r}>{r}</option>)}
          </select>
          <button className="btn btn-primary" style={{ padding: "6px 14px", fontSize: 13 }} onClick={add}>Add</button>
          <button className="btn btn-ghost" style={{ padding: "6px 10px", fontSize: 13 }} onClick={() => setAdding(false)}>Cancel</button>
        </div>
      )}

      {memberships.length ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {memberships.map((m: any) => (
            <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 12px", background: "var(--green-25)", borderRadius: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green-700)", flexShrink: 0 }}/>
              <div style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{m.committee?.name}</div>
              <span className="chip" style={{ fontSize: 11, padding: "1px 8px" }}>{m.role}</span>
              <button onClick={() => remove(m.id)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--err)", padding: "2px 4px" }}>
                <Icon name="trash" size={13}/>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ fontSize: 13, color: "var(--ink-400)", fontStyle: "italic" }}>Not assigned to any committee.</div>
      )}
    </div>
  );
}

function MemberForm({ member, onSave, onClose }: { member?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [parties, setParties] = useState<any[]>([]);
  const [constituencies, setConstituencies] = useState<any[]>([]);
  const [houseRoles, setHouseRoles] = useState<any[]>([]);
  const [f, setF] = useState({
    fullName: member?.fullName ?? "",
    title: member?.title ?? "Hon.",
    constituency: member?.constituency ?? "",
    party: member?.party ?? "",
    position: member?.position ?? "",
    photoUrl: member?.photoUrl ?? "",
    biography: member?.biography ?? "",
    publicationStatus: member?.publicationStatus ?? "PUBLISHED"
  });
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  useEffect(() => {
    api("/admin/parties").then((data: any[]) => setParties(data.sort((a, b) => a.acronym.localeCompare(b.acronym)))).catch(() => {});
    api("/admin/constituencies").then((data: any[]) => setConstituencies(data.sort((a, b) => a.name.localeCompare(b.name)))).catch(() => {});
    api("/admin/houseRoles").then((data: any[]) => setHouseRoles(data.sort((a, b) => a.rank - b.rank))).catch(() => {});
  }, []); // eslint-disable-line

  async function pickPhoto(e: any) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res: any = await api("/admin/upload-image", { method: "POST", body: form });
      s("photoUrl", res.url);
      toast("Member photo uploaded");
    } catch (err: any) { toast(err.message || "Upload failed", false); }
    finally { setUploading(false); e.target.value = ""; }
  }

  async function save() {
    if (!f.fullName.trim() || !f.constituency.trim()) { toast("Name and constituency are required", false); return; }
    setSaving(true);
    try {
      if (member) {
        await api(`/admin/members/${member.id}`, { method: "PATCH", body: JSON.stringify(f) });
        toast("Member updated");
      } else {
        await api("/admin/members", { method: "POST", body: JSON.stringify(f) });
        toast("Member added");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <FormGrid>
        <Field label="Honorific">
          <select value={f.title} onChange={e => s("title", e.target.value)}>
            <option value="Hon.">Hon.</option>
            <option value="Rt. Hon.">Rt. Hon.</option>
            <option value="Dr.">Dr.</option>
            <option value="Sen.">Sen.</option>
            <option value="">— None —</option>
          </select>
        </Field>
        <Field label="Full name">
          <input value={f.fullName} onChange={e => s("fullName", e.target.value)} minLength={2} maxLength={160} required placeholder="Aminu Bello"/>
        </Field>
        <Field label="Constituency / LGA">
          <select value={f.constituency} onChange={e => s("constituency", e.target.value)} required>
            <option value="">— Select constituency —</option>
            {constituencies.map(c => (
              <option key={c.id} value={c.name}>{c.name}{c.zone ? ` (${c.zone})` : ""}</option>
            ))}
          </select>
        </Field>
        <Field label="Party">
          <select value={f.party} onChange={e => s("party", e.target.value)}>
            <option value="">— Select party —</option>
            {parties.map(p => (
              <option key={p.id} value={p.acronym}>{p.acronym} — {p.name}</option>
            ))}
          </select>
        </Field>
        <Field label="House position / rank" span>
          <select value={f.position} onChange={e => s("position", e.target.value)}>
            <option value="">— Select position —</option>
            {houseRoles.map(r => (
              <option key={r.id} value={r.title}>{r.title}</option>
            ))}
          </select>
        </Field>
      </FormGrid>
      <Field label="Member photo" span>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {f.photoUrl && (
            <div style={{ position: "relative", flexShrink: 0 }}>
              <img
                src={mediaSrc(f.photoUrl)}
                alt="Member photo preview"
                style={{ height: 72, width: 72, objectFit: "cover", borderRadius: "50%", border: "1px solid var(--line)", background: "#fff" }}
              />
              <button
                type="button"
                onClick={() => s("photoUrl", "")}
                style={{ position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: "50%", background: "var(--err)", border: "none", color: "#fff", fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}
                title="Remove photo"
              >✕</button>
            </div>
          )}
          <label style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "8px 16px", borderRadius: 8, border: "1px dashed var(--line-2)",
            cursor: uploading ? "wait" : "pointer", fontSize: 13, color: "var(--ink-500)",
            background: "var(--surface-2)", userSelect: "none"
          }}>
            <Icon name="download" size={14}/>
            {uploading ? "Uploading…" : f.photoUrl ? "Replace photo" : "Browse image"}
            <input type="file" accept="image/*" style={{ display: "none" }} onChange={pickPhoto} disabled={uploading}/>
          </label>
          <span style={{ fontSize: 12, color: "var(--ink-400)" }}>PNG or JPG · max 5 MB</span>
        </div>
      </Field>
      <Field label="Biography" span>
        <textarea rows={4} value={f.biography} onChange={e => s("biography", e.target.value)} maxLength={3000} placeholder="Short biography for the public member directory"/>
      </Field>
      <Field label="Publication status" span>
        <select value={f.publicationStatus} onChange={e => s("publicationStatus", e.target.value)}>
          <option value="PUBLISHED">Published — visible in member directory</option>
          <option value="DRAFT">Draft — hidden from public</option>
        </select>
      </Field>

      {member && <CommitteeMemberships memberId={member.id}/>}

      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={member ? "Save changes" : "Add member"}/>
    </>
  );
}

export function MembersSection() {
  const api = useApi(); const toast = useToast();
  const [members, setMembers] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; member?: any }>({ open: false });

  const load = useCallback(() =>
    api("/admin/members").then((data: any[]) => setMembers(data)).catch(() => {}),
    [api]
  );
  useEffect(() => { load(); }, [load]);

  async function deleteMember(member: any) {
    if (!confirm(`Remove ${member.fullName} from the directory?`)) return;
    try { await api(`/admin/members/${member.id}`, { method: "DELETE" }); toast("Member removed"); load(); }
    catch (e: any) { toast(e.message, false); }
  }

  const filtered = members.filter(m => !q || m.fullName.toLowerCase().includes(q.toLowerCase()) || (m.constituency || "").toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <SectionHead eyebrow="Members" title="Member Directory"
        actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> Add member</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search members or constituencies…"/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} member{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Name</th><th>Constituency</th><th>Party</th><th>Position</th><th>Status</th><th>Updated</th><th></th></tr></thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.id} className="row">
                <td style={{ fontWeight: 500, whiteSpace: "nowrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {m.photoUrl ? (
                      <img src={mediaSrc(m.photoUrl)} alt="" style={{ width: 32, height: 32, borderRadius: "50%", objectFit: "cover", border: "1px solid var(--line)" }}/>
                    ) : (
                      <span style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--green-700)", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>
                        {m.fullName.split(" ").filter(Boolean).slice(-2).map((s: string) => s[0]).join("").toUpperCase()}
                      </span>
                    )}
                    <span>{m.title ? `${m.title} ` : ""}{m.fullName}</span>
                  </div>
                </td>
                <td style={{ fontSize: 13 }}>{m.constituency}</td>
                <td style={{ fontSize: 13 }}>{m.party || "—"}</td>
                <td style={{ fontSize: 13 }}>{m.position || "—"}</td>
                <td><PubToggle status={m.publicationStatus} onClick={async () => {
                  const newStatus = m.publicationStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
                  try {
                    await api(`/admin/members/${m.id}`, { method: "PATCH", body: JSON.stringify({ ...m, publicationStatus: newStatus }) });
                    toast(newStatus === "PUBLISHED" ? "Published" : "Set to draft"); load();
                  } catch (e: any) { toast(e.message, false); }
                }}/></td>
                <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{dateLabel(m.updatedAt)}</td>
                <td>
                  <div className="row-actions">
                    <button className="act-btn" onClick={() => setDrawer({ open: true, member: m })}><Icon name="pencil" size={13}/> Edit</button>
                    <button className="act-btn danger" onClick={() => deleteMember(m)}><Icon name="trash" size={13}/> Remove</button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={7}><EmptyState icon="users" message="No members found."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.member ? "Edit member" : "Add member"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <MemberForm member={drawer.member} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
    </>
  );
}
