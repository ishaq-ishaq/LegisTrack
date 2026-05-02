"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { API_URL, dateLabel } from "@/lib/api";
import { useApi } from "../_hooks";
import { useToast } from "../_toast";
import { Drawer } from "../_drawer";
import { Field, FormGrid, SectionHead, EmptyState, DrawerFooter } from "../_shared";

const logoSrc = (url: string) => url.startsWith("/") ? `${API_URL}${url}` : url;

// ─── Assemblies ───────────────────────────────────────────────────────────────

function AssemblyForm({ assembly, onSave, onClose }: { assembly?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState({
    number: assembly?.number?.toString() ?? "",
    name: assembly?.name ?? "",
    slug: assembly?.slug ?? "",
    startDate: assembly?.startDate ? assembly.startDate.slice(0, 10) : "",
    endDate: assembly?.endDate ? assembly.endDate.slice(0, 10) : "",
    isCurrent: assembly?.isCurrent ? "true" : "false",
    publicationStatus: assembly?.publicationStatus ?? "PUBLISHED"
  });
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  async function save() {
    if (!f.number || !f.name.trim() || !f.slug.trim()) { toast("Number, name and slug are required", false); return; }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(f.slug)) { toast("Slug must use lowercase letters, numbers and hyphens", false); return; }
    if (f.startDate && f.endDate && new Date(f.endDate) < new Date(f.startDate)) { toast("End date cannot be before start date", false); return; }
    setSaving(true);
    const payload = {
      ...f,
      number: Number(f.number),
      isCurrent: f.isCurrent === "true"
    };
    try {
      if (assembly) {
        await api(`/admin/assemblies/${assembly.id}`, { method: "PATCH", body: JSON.stringify(payload) });
        toast("Assembly updated");
      } else {
        await api("/admin/assemblies", { method: "POST", body: JSON.stringify(payload) });
        toast("Assembly added");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <FormGrid>
        <Field label="Assembly number">
          <input type="number" min={1} value={f.number} onChange={e => s("number", e.target.value)} required placeholder="9"/>
        </Field>
        <Field label="Slug">
          <input value={f.slug} onChange={e => s("slug", e.target.value)} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} required placeholder="9th"/>
        </Field>
        <Field label="Name" span>
          <input value={f.name} onChange={e => s("name", e.target.value)} minLength={2} maxLength={120} required placeholder="9th Assembly"/>
        </Field>
        <Field label="Start date">
          <input type="date" value={f.startDate} onChange={e => s("startDate", e.target.value)}/>
        </Field>
        <Field label="End date">
          <input type="date" value={f.endDate} onChange={e => s("endDate", e.target.value)}/>
        </Field>
        <Field label="Current assembly">
          <select value={f.isCurrent} onChange={e => s("isCurrent", e.target.value)}>
            <option value="false">No</option>
            <option value="true">Yes</option>
          </select>
        </Field>
        <Field label="Publication status">
          <select value={f.publicationStatus} onChange={e => s("publicationStatus", e.target.value)}>
            <option value="PUBLISHED">Published</option>
            <option value="DRAFT">Draft</option>
            <option value="ARCHIVED">Archived</option>
          </select>
        </Field>
      </FormGrid>
      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={assembly ? "Save changes" : "Add assembly"}/>
    </>
  );
}

export function AssembliesSection() {
  const api = useApi(); const toast = useToast();
  const [assemblies, setAssemblies] = useState<any[]>([]);
  const [drawer, setDrawer] = useState<{ open: boolean; assembly?: any }>({ open: false });

  const load = useCallback(() =>
    api("/admin/assemblies").then((data: any[]) => setAssemblies(data)).catch(() => {}),
    [api]
  );
  useEffect(() => { load(); }, [load]);

  async function deleteAssembly(assembly: any) {
    if (!confirm(`Delete "${assembly.name}"? This removes its scoped bills, members, motions, committees, sessions and documents.`)) return;
    try { await api(`/admin/assemblies/${assembly.id}`, { method: "DELETE" }); toast("Assembly deleted"); load(); }
    catch (e: any) { toast(e.message, false); }
  }

  return (
    <>
      <SectionHead eyebrow="Reference data" title="Assemblies"
        actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> Add assembly</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <table className="tbl">
          <thead><tr><th>Assembly</th><th>Period</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {assemblies.map(a => (
              <tr key={a.id} className="row">
                <td>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{a.name}</div>
                  <div className="mono" style={{ fontSize: 12, color: "var(--ink-400)", marginTop: 3 }}>{a.slug}</div>
                </td>
                <td style={{ fontSize: 13, color: "var(--ink-500)" }}>
                  {a.startDate ? dateLabel(a.startDate) : "—"} - {a.endDate ? dateLabel(a.endDate) : "Present"}
                </td>
                <td>
                  <span className={`badge ${a.isCurrent ? "b-passed" : "b-draft"}`}>{a.isCurrent ? "Current" : a.publicationStatus}</span>
                </td>
                <td>
                  <div className="row-actions">
                    <button className="act-btn" onClick={() => setDrawer({ open: true, assembly: a })}><Icon name="pencil" size={13}/> Edit</button>
                    <button className="act-btn danger" onClick={() => deleteAssembly(a)}><Icon name="trash" size={13}/> Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!assemblies.length && <tr><td colSpan={4}><EmptyState icon="building" message="No assemblies configured yet."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.assembly ? "Edit assembly" : "Add assembly"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <AssemblyForm assembly={drawer.assembly} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
    </>
  );
}

// ─── Parties ──────────────────────────────────────────────────────────────────

function PartyForm({ party, onSave, onClose }: { party?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [f, setF] = useState({
    name: party?.name ?? "",
    acronym: party?.acronym ?? "",
    color: party?.color ?? "#1a7f4e",
    logoUrl: party?.logoUrl ?? ""
  });
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  async function pickLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res: any = await api("/admin/upload-image", { method: "POST", body: form });
      s("logoUrl", res.url);
      toast("Logo uploaded");
    } catch (err: any) { toast(err.message || "Upload failed", false); }
    finally { setUploading(false); e.target.value = ""; }
  }

  async function save() {
    if (!f.name.trim() || !f.acronym.trim()) { toast("Name and acronym are required", false); return; }
    if (f.color && !/^#[0-9a-f]{6}$/i.test(f.color)) { toast("Enter a valid hex colour", false); return; }
    setSaving(true);
    try {
      if (party) {
        await api(`/admin/parties/${party.id}`, { method: "PATCH", body: JSON.stringify(f) });
        toast("Party updated");
      } else {
        await api("/admin/parties", { method: "POST", body: JSON.stringify(f) });
        toast("Party added");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <FormGrid>
        <Field label="Acronym">
          <input value={f.acronym} onChange={e => s("acronym", e.target.value.toUpperCase())} minLength={1} maxLength={12} required placeholder="APC"/>
        </Field>
        <Field label="Full name">
          <input value={f.name} onChange={e => s("name", e.target.value)} minLength={2} maxLength={120} required placeholder="All Progressives Congress"/>
        </Field>
        <Field label="Party colour" span>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <input type="color" value={f.color} onChange={e => s("color", e.target.value)}
              style={{ width: 44, height: 36, padding: 2, border: "1px solid var(--line)", borderRadius: 6, cursor: "pointer", flexShrink: 0 }}/>
            <input value={f.color} onChange={e => s("color", e.target.value)} pattern="#[0-9a-fA-F]{6}" placeholder="#1a7f4e"
              style={{ flex: 1, fontFamily: "monospace", fontSize: 13 }}/>
          </div>
        </Field>
      </FormGrid>

      <Field label="Party logo" span>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          {f.logoUrl && (
            <div style={{ position: "relative", flexShrink: 0 }}>
              <img src={logoSrc(f.logoUrl)} alt="Party logo" style={{ height: 56, width: 56, objectFit: "contain", borderRadius: 8, border: "1px solid var(--line)", background: "#fff", padding: 4 }}/>
              <button
                onClick={() => s("logoUrl", "")}
                style={{ position: "absolute", top: -6, right: -6, width: 18, height: 18, borderRadius: "50%", background: "var(--err)", border: "none", color: "#fff", fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", lineHeight: 1 }}
                title="Remove logo"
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
            {uploading ? "Uploading…" : f.logoUrl ? "Replace logo" : "Browse image"}
            <input type="file" accept="image/*" style={{ display: "none" }} onChange={pickLogo} disabled={uploading}/>
          </label>
          <span style={{ fontSize: 12, color: "var(--ink-400)" }}>PNG, SVG or JPG · max 5 MB</span>
        </div>
      </Field>

      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={party ? "Save changes" : "Add party"}/>
    </>
  );
}

export function PartiesSection() {
  const api = useApi(); const toast = useToast();
  const [parties, setParties] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; party?: any }>({ open: false });

  const load = useCallback(() =>
    api("/admin/parties").then((data: any[]) => setParties(data.sort((a, b) => a.acronym.localeCompare(b.acronym)))).catch(() => {}),
    [api]
  );
  useEffect(() => { load(); }, [load]);

  async function deleteParty(p: any) {
    if (!confirm(`Delete party "${p.acronym}"? Members with this party will keep the text value.`)) return;
    try { await api(`/admin/parties/${p.id}`, { method: "DELETE" }); toast("Party deleted"); load(); }
    catch (e: any) { toast(e.message, false); }
  }

  const filtered = parties.filter(p => !q || p.acronym.toLowerCase().includes(q.toLowerCase()) || p.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <SectionHead eyebrow="Reference data" title="Political Parties"
        actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> Add party</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search parties…"/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} part{filtered.length !== 1 ? "ies" : "y"}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Acronym</th><th>Full name</th><th>Colour</th><th>Logo</th><th></th></tr></thead>
          <tbody>
            {filtered.map(p => (
              <tr key={p.id} className="row">
                <td style={{ fontWeight: 600, fontSize: 13, width: 100 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {p.color && <span style={{ width: 10, height: 10, borderRadius: "50%", background: p.color, flexShrink: 0, display: "inline-block" }}/>}
                    {p.acronym}
                  </div>
                </td>
                <td style={{ fontSize: 13 }}>{p.name}</td>
                <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{p.color || "—"}</td>
                <td style={{ width: 48 }}>
                  {p.logoUrl ? <img src={logoSrc(p.logoUrl)} alt="" style={{ height: 28, objectFit: "contain" }}/> : <span style={{ color: "var(--ink-400)", fontSize: 12 }}>—</span>}
                </td>
                <td>
                  <div className="row-actions">
                    <button className="act-btn" onClick={() => setDrawer({ open: true, party: p })}><Icon name="pencil" size={13}/> Edit</button>
                    <button className="act-btn danger" onClick={() => deleteParty(p)}><Icon name="trash" size={13}/> Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={5}><EmptyState icon="doc" message="No parties added yet."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.party ? "Edit party" : "Add party"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <PartyForm party={drawer.party} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
    </>
  );
}

// ─── Constituencies ───────────────────────────────────────────────────────────

const ZONES = ["Central", "Eastern", "Western", "Northern", "Southern"];

function ConstituencyForm({ constituency, onSave, onClose }: { constituency?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState({ name: constituency?.name ?? "", zone: constituency?.zone ?? "" });
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  async function save() {
    if (!f.name.trim()) { toast("Name is required", false); return; }
    setSaving(true);
    try {
      if (constituency) {
        await api(`/admin/constituencies/${constituency.id}`, { method: "PATCH", body: JSON.stringify(f) });
        toast("Constituency updated");
      } else {
        await api("/admin/constituencies", { method: "POST", body: JSON.stringify(f) });
        toast("Constituency added");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <FormGrid>
        <Field label="Name / LGA">
          <input value={f.name} onChange={e => s("name", e.target.value)} minLength={2} maxLength={120} required placeholder="Katsina"/>
        </Field>
        <Field label="Zone (optional)">
          <select value={f.zone} onChange={e => s("zone", e.target.value)}>
            <option value="">— No zone —</option>
            {ZONES.map(z => <option key={z}>{z}</option>)}
          </select>
        </Field>
      </FormGrid>
      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={constituency ? "Save changes" : "Add constituency"}/>
    </>
  );
}

export function ConstituenciesSection() {
  const api = useApi(); const toast = useToast();
  const [constituencies, setConstituencies] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; constituency?: any }>({ open: false });

  const load = useCallback(() =>
    api("/admin/constituencies").then((data: any[]) => setConstituencies(data.sort((a, b) => a.name.localeCompare(b.name)))).catch(() => {}),
    [api]
  );
  useEffect(() => { load(); }, [load]);

  async function deleteConstituency(c: any) {
    if (!confirm(`Delete constituency "${c.name}"? Members with this constituency will keep the text value.`)) return;
    try { await api(`/admin/constituencies/${c.id}`, { method: "DELETE" }); toast("Constituency deleted"); load(); }
    catch (e: any) { toast(e.message, false); }
  }

  const filtered = constituencies.filter(c => !q || c.name.toLowerCase().includes(q.toLowerCase()) || (c.zone || "").toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <SectionHead eyebrow="Reference data" title="Constituencies / LGAs"
        actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> Add constituency</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search constituencies…"/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} constituenc{filtered.length !== 1 ? "ies" : "y"}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Name / LGA</th><th>Zone</th><th></th></tr></thead>
          <tbody>
            {filtered.map(c => (
              <tr key={c.id} className="row">
                <td style={{ fontWeight: 500, fontSize: 13 }}>{c.name}</td>
                <td style={{ fontSize: 13, color: "var(--ink-500)" }}>{c.zone || "—"}</td>
                <td>
                  <div className="row-actions">
                    <button className="act-btn" onClick={() => setDrawer({ open: true, constituency: c })}><Icon name="pencil" size={13}/> Edit</button>
                    <button className="act-btn danger" onClick={() => deleteConstituency(c)}><Icon name="trash" size={13}/> Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={3}><EmptyState icon="pin" message="No constituencies added yet."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.constituency ? "Edit constituency" : "Add constituency"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <ConstituencyForm constituency={drawer.constituency} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
    </>
  );
}

// ─── House Roles ──────────────────────────────────────────────────────────────

function HouseRoleForm({ role, onSave, onClose }: { role?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [f, setF] = useState({ title: role?.title ?? "", rank: role?.rank?.toString() ?? "99" });
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  async function save() {
    if (!f.title.trim()) { toast("Title is required", false); return; }
    setSaving(true);
    try {
      if (role) {
        await api(`/admin/houseRoles/${role.id}`, { method: "PATCH", body: JSON.stringify({ title: f.title, rank: Number(f.rank) }) });
        toast("House role updated");
      } else {
        await api("/admin/houseRoles", { method: "POST", body: JSON.stringify({ title: f.title, rank: Number(f.rank) }) });
        toast("House role added");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <FormGrid>
        <Field label="Title">
          <input value={f.title} onChange={e => s("title", e.target.value)} minLength={2} maxLength={120} required placeholder="Speaker"/>
        </Field>
        <Field label="Rank (lower = higher rank)">
          <input type="number" min={1} value={f.rank} onChange={e => s("rank", e.target.value)} placeholder="1"/>
        </Field>
      </FormGrid>
      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={role ? "Save changes" : "Add role"}/>
    </>
  );
}

export function HouseRolesSection() {
  const api = useApi(); const toast = useToast();
  const [roles, setRoles] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; role?: any }>({ open: false });

  const load = useCallback(() =>
    api("/admin/houseRoles").then((data: any[]) => setRoles(data.sort((a, b) => a.rank - b.rank))).catch(() => {}),
    [api]
  );
  useEffect(() => { load(); }, [load]);

  async function deleteRole(r: any) {
    if (!confirm(`Delete house role "${r.title}"? Members with this position will keep the text value.`)) return;
    try { await api(`/admin/houseRoles/${r.id}`, { method: "DELETE" }); toast("Role deleted"); load(); }
    catch (e: any) { toast(e.message, false); }
  }

  const filtered = roles.filter(r => !q || r.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <SectionHead eyebrow="Reference data" title="House Roles & Positions"
        actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> Add role</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search roles…"/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} role{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Title</th><th>Rank</th><th></th></tr></thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className="row">
                <td style={{ fontWeight: 500, fontSize: 13 }}>{r.title}</td>
                <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{r.rank}</td>
                <td>
                  <div className="row-actions">
                    <button className="act-btn" onClick={() => setDrawer({ open: true, role: r })}><Icon name="pencil" size={13}/> Edit</button>
                    <button className="act-btn danger" onClick={() => deleteRole(r)}><Icon name="trash" size={13}/> Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={3}><EmptyState icon="gavel" message="No house roles defined yet."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.role ? "Edit role" : "Add house role"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <HouseRoleForm role={drawer.role} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
    </>
  );
}
