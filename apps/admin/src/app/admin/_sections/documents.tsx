"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { API_URL, dateLabel } from "@/lib/api";
import { useApi, getToken } from "../_hooks";
import { useToast } from "../_toast";
import { Drawer } from "../_drawer";
import { Field, PubToggle, SectionHead, EmptyState, DrawerFooter, PUB_OPTIONS } from "../_shared";
import { useRouter } from "next/navigation";

function UploadForm({ onSave, onClose }: { onSave: () => void; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const api = useApi();
  const [saving, setSaving] = useState(false);
  const [bills, setBills] = useState<any[]>([]);
  const [hearings, setHearings] = useState<any[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [f, setF] = useState({ title: "", description: "", billId: "", hearingId: "", publicationStatus: "DRAFT" });

  useEffect(() => {
    api("/admin/bills").then((data: any[]) => setBills(data)).catch(() => {});
    api("/admin/hearings").then((data: any[]) => setHearings(data)).catch(() => {});
  }, []); // eslint-disable-line
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  async function upload() {
    if (!file) { toast("Select a PDF file first", false); return; }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast("Only PDF documents can be uploaded", false);
      return;
    }
    const token = getToken();
    if (!token) { router.push("/login"); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", f.title || file.name);
      if (f.description) fd.append("description", f.description);
      if (f.billId) fd.append("billId", f.billId);
      if (f.hearingId) fd.append("hearingId", f.hearingId);
      fd.append("publicationStatus", f.publicationStatus);
      const res = await fetch(`${API_URL}/documents/upload`, {
        method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd
      });
      if (!res.ok) throw new Error("Upload failed");
      toast("Document uploaded");
      onSave();
    } catch (e: any) { toast(e.message || "Upload failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <label style={{ display: "block", border: "2px dashed var(--line)", borderRadius: 10, padding: 24, textAlign: "center", background: "var(--green-25)", cursor: "pointer" }}>
        <input type="file" style={{ display: "none" }} onChange={e => setFile(e.target.files?.[0] ?? null)} accept="application/pdf,.pdf"/>
        <Icon name="download" size={28}/>
        <p style={{ margin: "10px 0 4px", fontWeight: 500, color: "var(--green-900)" }}>
          {file ? file.name : "Click to choose a file"}
        </p>
        <p style={{ fontSize: 12, color: "var(--ink-500)", margin: 0 }}>PDF only — max 25 MB</p>
      </label>
      <Field label="Document title (defaults to filename)" span>
        <input value={f.title} onChange={e => s("title", e.target.value)} maxLength={180} placeholder={file?.name || "Document title"}/>
      </Field>
      <Field label="Description" span>
        <textarea rows={2} value={f.description} onChange={e => s("description", e.target.value)} maxLength={1000} placeholder="Short description"/>
      </Field>
      <Field label="Link to bill (optional)" span>
        <select value={f.billId} onChange={e => s("billId", e.target.value)}>
          <option value="">— Not linked to a bill —</option>
          {bills.map(b => <option key={b.id} value={b.id}>{b.billNo} — {b.title?.slice(0, 45)}</option>)}
        </select>
      </Field>
      <Field label="Link to public hearing (optional)" span>
        <select value={f.hearingId} onChange={e => s("hearingId", e.target.value)}>
          <option value="">— Not linked to a public hearing —</option>
          {hearings.map(h => <option key={h.id} value={h.id}>{h.title?.slice(0, 70)}</option>)}
        </select>
      </Field>
      <Field label="Publication status" span>
        <select value={f.publicationStatus} onChange={e => s("publicationStatus", e.target.value)}>
          {PUB_OPTIONS.slice(0, 2).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <DrawerFooter onClose={onClose} onSave={upload} saving={saving || !file} label="Upload document"/>
    </>
  );
}

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function DocumentsSection() {
  const api = useApi(); const toast = useToast();
  const [docs, setDocs] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState(false);

  const load = useCallback(() => api("/admin/documents").then(setDocs).catch(() => {}), [api]);
  useEffect(() => { load(); }, [load]);

  async function deleteDoc(doc: any) {
    if (!confirm(`Delete document "${doc.title}"?`)) return;
    try { await api(`/admin/documents/${doc.id}`, { method: "DELETE" }); toast("Document deleted"); load(); }
    catch (e: any) { toast(e.message, false); }
  }

  const filtered = docs.filter(d => !q || d.title.toLowerCase().includes(q.toLowerCase()) || (d.originalName || "").toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <SectionHead eyebrow="Documents" title="Document Archive"
        actions={<button className="btn btn-primary" onClick={() => setDrawer(true)}><Icon name="plus" size={14}/> Upload document</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search documents…"/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} file{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Title</th><th>File</th><th>Linked to</th><th>Size</th><th>Status</th><th>Uploaded</th><th></th></tr></thead>
          <tbody>
            {filtered.map(d => (
              <tr key={d.id} className="row">
                <td style={{ fontWeight: 500, maxWidth: 260 }}>
                  <a href={`${API_URL}${d.url}`} target="_blank" rel="noreferrer" style={{ color: "var(--green-700)" }}>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.title}</div>
                  </a>
                </td>
                <td className="mono" style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{d.originalName}</td>
                <td style={{ fontSize: 12.5 }}>
                  {d.bill ? <span className="badge b-committee">{d.bill.billNo}</span> : d.motion ? <span className="badge b-pending">Motion</span> : <span style={{ color: "var(--ink-400)" }}>—</span>}
                </td>
                <td className="mono" style={{ fontSize: 12 }}>{fmtSize(d.size)}</td>
                <td><PubToggle status={d.publicationStatus} onClick={async () => {
                  const newStatus = d.publicationStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
                  try {
                    await api(`/admin/documents/${d.id}`, { method: "PATCH", body: JSON.stringify({ publicationStatus: newStatus }) });
                    toast(newStatus === "PUBLISHED" ? "Published" : "Set to draft"); load();
                  } catch (e: any) { toast(e.message, false); }
                }}/></td>
                <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{dateLabel(d.createdAt)}</td>
                <td>
                  <div className="row-actions">
                    <a className="act-btn" href={`${API_URL}${d.url}`} target="_blank" rel="noreferrer"><Icon name="download" size={13}/> View</a>
                    <button className="act-btn danger" onClick={() => deleteDoc(d)}><Icon name="trash" size={13}/> Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={7}><EmptyState icon="doc" message="No documents uploaded yet."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title="Upload document" open={drawer} onClose={() => setDrawer(false)}>
        <UploadForm onSave={() => { setDrawer(false); load(); }} onClose={() => setDrawer(false)}/>
      </Drawer>
    </>
  );
}
