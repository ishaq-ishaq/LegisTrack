"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { dateLabel, stageLabel } from "@/lib/api";
import { useApi } from "../_hooks";
import { useToast } from "../_toast";
import { Drawer } from "../_drawer";
import { Field, FormGrid, PubToggle, SectionHead, EmptyState, DrawerFooter, BILL_STAGES, BILL_CATEGORIES, PUB_OPTIONS } from "../_shared";

const BILL_NEXT: Record<string, string[]> = {
  DRAFTING: ["FIRST_READING", "WITHDRAWN"],
  FIRST_READING: ["SECOND_READING", "WITHDRAWN"],
  SECOND_READING: ["COMMITTEE_REVIEW", "WITHDRAWN"],
  COMMITTEE_REVIEW: ["THIRD_READING", "WITHDRAWN"],
  THIRD_READING: ["PASSED", "WITHDRAWN"],
  PASSED: ["ASSENTED"],
  ASSENTED: [],
  WITHDRAWN: []
};

function BillForm({ bill, onSave, onClose }: { bill?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [members, setMembers] = useState<any[]>([]);
  const [f, setF] = useState({
    billNo: bill?.billNo ?? "",
    title: bill?.title ?? "",
    summary: bill?.summary ?? "",
    category: bill?.category ?? "",
    stage: bill?.stage ?? "DRAFTING",
    sponsorId: bill?.sponsor?.id ?? bill?.sponsorId ?? "",
    introducedAt: bill?.introducedAt ? bill.introducedAt.slice(0, 10) : "",
    publicationStatus: bill?.publicationStatus ?? "DRAFT",
    stageNote: ""
  });
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  useEffect(() => {
    api("/admin/members").then((data: any[]) => setMembers(data)).catch(() => {});
  }, []); // eslint-disable-line

  async function save() {
    if (!f.billNo.trim() || !f.title.trim()) { toast("Bill number and title are required", false); return; }
    setSaving(true);
    try {
      if (bill) {
        await api(`/admin/bills/${bill.id}`, { method: "PATCH", body: JSON.stringify(f) });
        toast("Bill updated");
      } else {
        await api("/admin/bills", { method: "POST", body: JSON.stringify(f) });
        toast("Bill created");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <Field label="Bill number" span>
        <input value={f.billNo} onChange={e => s("billNo", e.target.value)} minLength={2} maxLength={60} required placeholder="KSHA-B/2026/001"/>
      </Field>
      <Field label="Title" span>
        <input value={f.title} onChange={e => s("title", e.target.value)} minLength={3} maxLength={240} required placeholder="Full long title of the bill"/>
      </Field>
      <Field label="Plain-language summary" span>
        <textarea rows={3} value={f.summary} onChange={e => s("summary", e.target.value)} maxLength={2000} placeholder="Summary visible on the public portal"/>
      </Field>
      <FormGrid>
        <Field label="Category">
          <select value={f.category} onChange={e => s("category", e.target.value)}>
            <option value="">— Select —</option>
            {BILL_CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Current stage">
          <select value={f.stage} onChange={e => s("stage", e.target.value)} disabled={!!bill}>
            {BILL_STAGES.map(st => <option key={st} value={st}>{stageLabel(st)}</option>)}
          </select>
        </Field>
        <Field label="Primary sponsor">
          <select value={f.sponsorId} onChange={e => s("sponsorId", e.target.value)}>
            <option value="">— Not assigned —</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.title ? `${m.title} ` : ""}{m.fullName}</option>)}
          </select>
        </Field>
        <Field label="Date introduced">
          <input type="date" value={f.introducedAt} onChange={e => s("introducedAt", e.target.value)}/>
        </Field>
      </FormGrid>
      {bill && (
        <Field label="Stage change note (optional)" span>
          <input value={f.stageNote} onChange={e => s("stageNote", e.target.value)} placeholder="Reason for stage change — logged in history"/>
        </Field>
      )}
      <Field label="Publication status" span>
        <select value={f.publicationStatus} onChange={e => s("publicationStatus", e.target.value)}>
          {PUB_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={bill ? "Save changes" : "Create bill"}/>
    </>
  );
}

function BillDocumentUpload({ bill, onSave, onClose }: { bill: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [f, setF] = useState({
    title: "",
    description: "",
    publicationStatus: "PUBLISHED"
  });
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  async function upload() {
    if (!file) { toast("Choose a PDF document to upload", false); return; }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      toast("Only PDF documents can be uploaded", false);
      return;
    }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("billId", bill.id);
      fd.append("title", f.title.trim() || file.name);
      fd.append("description", f.description);
      fd.append("publicationStatus", f.publicationStatus);
      await api("/documents/upload", { method: "POST", body: fd });
      toast(f.publicationStatus === "PUBLISHED" ? "Bill document uploaded and published" : "Bill document uploaded");
      onSave();
    } catch (e: any) { toast(e.message || "Upload failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <Field label="Bill" span>
        <div className="card" style={{ padding: 12, background: "var(--ink-50)" }}>
          <div className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{bill.billNo}</div>
          <div style={{ fontWeight: 600, color: "var(--green-900)", marginTop: 4 }}>{bill.title}</div>
        </div>
      </Field>
      <Field label="Document file" span>
        <label style={{ display: "block", border: "2px dashed var(--line)", borderRadius: 10, padding: 24, textAlign: "center", background: "var(--green-25)", cursor: "pointer" }}>
          <input type="file" style={{ display: "none" }} onChange={e => setFile(e.target.files?.[0] || null)} accept="application/pdf,.pdf"/>
          <Icon name="download" size={28}/>
          <p style={{ margin: "10px 0 4px", fontWeight: 500, color: "var(--green-900)" }}>
            {file ? file.name : "Click to choose a related bill document"}
          </p>
          <p style={{ fontSize: 12, color: "var(--ink-500)", margin: 0 }}>PDF only</p>
        </label>
      </Field>
      <Field label="Document title" span>
        <input value={f.title} onChange={e => s("title", e.target.value)} maxLength={180} placeholder="Defaults to the file name"/>
      </Field>
      <Field label="Description" span>
        <textarea rows={3} value={f.description} onChange={e => s("description", e.target.value)} maxLength={1000} placeholder="Optional context for this document"/>
      </Field>
      <Field label="Publication status" span>
        <select value={f.publicationStatus} onChange={e => s("publicationStatus", e.target.value)}>
          {PUB_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <DrawerFooter onClose={onClose} onSave={upload} saving={saving || !file} label="Upload document"/>
    </>
  );
}

export function BillsSection() {
  const api = useApi(); const toast = useToast();
  const [bills, setBills] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [stageFilter, setStageFilter] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; bill?: any }>({ open: false });
  const [docDrawer, setDocDrawer] = useState<{ open: boolean; bill?: any }>({ open: false });
  const [actionDrawer, setActionDrawer] = useState<{ open: boolean; bill?: any }>({ open: false });

  const load = useCallback(() => api("/admin/bills").then(setBills).catch(() => {}), [api]);
  useEffect(() => { load(); }, [load]);

  async function togglePub(bill: any) {
    const newStatus = bill.publicationStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      await api(`/admin/bills/${bill.id}`, { method: "PATCH", body: JSON.stringify({
        billNo: bill.billNo, title: bill.title, summary: bill.summary,
        category: bill.category, stage: bill.stage,
        sponsorId: bill.sponsor?.id ?? bill.sponsorId,
        introducedAt: bill.introducedAt, publicationStatus: newStatus
      })});
      toast(newStatus === "PUBLISHED" ? "Bill published" : "Bill set to draft");
      load();
    } catch (e: any) { toast(e.message, false); }
  }

  async function deleteBill(bill: any) {
    if (!confirm(`Delete "${bill.title}"? This cannot be undone.`)) return;
    try {
      await api(`/admin/bills/${bill.id}`, { method: "DELETE" });
      toast("Bill deleted"); load();
    } catch (e: any) { toast(e.message, false); }
  }

  async function transitionBill(bill: any, stage: string) {
    const note = prompt(`Move "${bill.billNo}" to ${stageLabel(stage)}? Add a note for the lifecycle history:`);
    if (note === null) return;
    try {
      await api(`/admin/bills/${bill.id}/transition`, { method: "POST", body: JSON.stringify({ stage, note }) });
      toast(`Bill moved to ${stageLabel(stage)}`);
      await load();
      setActionDrawer({ open: false });
    } catch (e: any) { toast(e.message, false); }
  }

  const filtered = bills.filter(b =>
    (!stageFilter || b.stage === stageFilter) &&
    (!q || b.title.toLowerCase().includes(q.toLowerCase()) || b.billNo.toLowerCase().includes(q.toLowerCase()) || (b.sponsor?.fullName || "").toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <>
      <SectionHead eyebrow="Bills" title="Manage Bills"
        actions={<>
          <button className="btn btn-ghost"><Icon name="download" size={14}/> Export</button>
          <button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> New bill</button>
        </>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search bills…"/>
          </div>
          <select className="btn btn-ghost" style={{ background: "#fff" }} value={stageFilter} onChange={e => setStageFilter(e.target.value)}>
            <option value="">All stages</option>
            {BILL_STAGES.map(s => <option key={s} value={s}>{stageLabel(s)}</option>)}
          </select>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} bill{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        <table className="tbl">
          <thead>
            <tr><th>Bill no.</th><th>Title</th><th>Sponsor</th><th>Stage</th><th>Status</th><th>Updated</th></tr>
          </thead>
          <tbody>
            {filtered.map(bill => (
              <tr key={bill.id} className="row clickable-row" onClick={() => setActionDrawer({ open: true, bill })}>
                <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)", whiteSpace: "nowrap" }}>{bill.billNo}</td>
                <td style={{ fontWeight: 500, maxWidth: 320 }}><div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{bill.title}</div></td>
                <td style={{ fontSize: 13, whiteSpace: "nowrap" }}>{bill.sponsor ? `${bill.sponsor.title ? `${bill.sponsor.title} ` : ""}${bill.sponsor.fullName}` : "—"}</td>
                <td style={{ whiteSpace: "nowrap" }}><span className="badge b-committee">{stageLabel(bill.stage)}</span></td>
                <td><span className={`pub-toggle ${bill.publicationStatus === "PUBLISHED" ? "published" : "draft"}`}>{bill.publicationStatus}</span></td>
                <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)", whiteSpace: "nowrap" }}>{dateLabel(bill.updatedAt)}</td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={6}><EmptyState icon="doc" message={q || stageFilter ? "No bills match your filters." : "No bills yet — create the first one."}/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.bill ? "Edit bill" : "New bill"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <BillForm bill={drawer.bill} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
      <Drawer title="Bill actions" open={actionDrawer.open} onClose={() => setActionDrawer({ open: false })}>
        {actionDrawer.bill && (
          <div className="action-panel">
            <div className="action-summary">
              <div className="mono">{actionDrawer.bill.billNo}</div>
              <h3>{actionDrawer.bill.title}</h3>
              <p>{actionDrawer.bill.sponsor ? `${actionDrawer.bill.sponsor.title ? `${actionDrawer.bill.sponsor.title} ` : ""}${actionDrawer.bill.sponsor.fullName}` : "Sponsor not assigned"}</p>
              <div className="action-chips">
                <span className="badge b-committee">{stageLabel(actionDrawer.bill.stage)}</span>
                <span className={`pub-toggle ${actionDrawer.bill.publicationStatus === "PUBLISHED" ? "published" : "draft"}`}>{actionDrawer.bill.publicationStatus}</span>
                <span>{dateLabel(actionDrawer.bill.updatedAt)}</span>
              </div>
            </div>

            <div className="action-group">
              <h4>Lifecycle</h4>
              <div className="action-grid">
                {(BILL_NEXT[actionDrawer.bill.stage] || []).map(stage => (
                  <button key={stage} className="act-btn" onClick={() => transitionBill(actionDrawer.bill, stage)}>
                    <Icon name={stage === "WITHDRAWN" ? "trash" : "arrow"} size={13}/> Move to {stageLabel(stage)}
                  </button>
                ))}
                {!(BILL_NEXT[actionDrawer.bill.stage] || []).length && <p>No next lifecycle action available.</p>}
              </div>
            </div>

            <div className="action-group">
              <h4>Record actions</h4>
              <div className="action-grid">
                <button className="act-btn" onClick={() => togglePub(actionDrawer.bill)}><Icon name="eye" size={13}/> {actionDrawer.bill.publicationStatus === "PUBLISHED" ? "Set to draft" : "Publish"}</button>
                <button className="act-btn" onClick={() => { setActionDrawer({ open: false }); setDocDrawer({ open: true, bill: actionDrawer.bill }); }}><Icon name="download" size={13}/> Upload document</button>
                <button className="act-btn" onClick={() => { setActionDrawer({ open: false }); setDrawer({ open: true, bill: actionDrawer.bill }); }}><Icon name="pencil" size={13}/> Edit bill</button>
                <button className="act-btn danger" onClick={() => { deleteBill(actionDrawer.bill); setActionDrawer({ open: false }); }}><Icon name="trash" size={13}/> Delete bill</button>
              </div>
            </div>
          </div>
        )}
      </Drawer>
      <Drawer title="Upload bill document" open={docDrawer.open} onClose={() => setDocDrawer({ open: false })}>
        {docDrawer.bill && (
          <BillDocumentUpload
            bill={docDrawer.bill}
            onSave={() => { setDocDrawer({ open: false }); load(); }}
            onClose={() => setDocDrawer({ open: false })}
          />
        )}
      </Drawer>
    </>
  );
}
