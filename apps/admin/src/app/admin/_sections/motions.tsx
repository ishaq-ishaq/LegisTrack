"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { dateLabel, stageLabel } from "@/lib/api";
import { useApi } from "../_hooks";
import { useToast } from "../_toast";
import { Drawer } from "../_drawer";
import { Field, FormGrid, PubToggle, SectionHead, EmptyState, DrawerFooter, MOTION_STATUSES, PUB_OPTIONS } from "../_shared";

const MOTION_NEXT: Record<string, string[]> = {
  PENDING: ["PROPOSED", "WITHDRAWN"],
  PROPOSED: ["DEBATED", "WITHDRAWN"],
  DEBATED: ["ADOPTED", "REJECTED", "WITHDRAWN"],
  ADOPTED: [],
  REJECTED: [],
  WITHDRAWN: []
};

function MotionForm({ motion, onSave, onClose }: { motion?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [members, setMembers] = useState<any[]>([]);
  const [f, setF] = useState({
    reference: motion?.reference ?? "",
    title: motion?.title ?? "",
    summary: motion?.summary ?? "",
    status: motion?.status ?? "PENDING",
    sponsorId: motion?.sponsor?.id ?? motion?.sponsorId ?? "",
    movedAt: motion?.movedAt ? motion.movedAt.slice(0, 10) : "",
    publicationStatus: motion?.publicationStatus ?? "DRAFT"
  });
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  useEffect(() => {
    api("/admin/members").then((data: any[]) => setMembers(data)).catch(() => {});
  }, []); // eslint-disable-line

  async function save() {
    if (!f.reference.trim() || !f.title.trim()) { toast("Reference and title are required", false); return; }
    setSaving(true);
    try {
      if (motion) {
        await api(`/admin/motions/${motion.id}`, { method: "PATCH", body: JSON.stringify(f) });
        toast("Motion updated");
      } else {
        await api("/admin/motions", { method: "POST", body: JSON.stringify(f) });
        toast("Motion created");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <Field label="Reference" span>
        <input value={f.reference} onChange={e => s("reference", e.target.value)} minLength={2} maxLength={60} required placeholder="M/219"/>
      </Field>
      <Field label="Title" span>
        <input value={f.title} onChange={e => s("title", e.target.value)} minLength={3} maxLength={240} required placeholder="Full motion title"/>
      </Field>
      <Field label="Summary" span>
        <textarea rows={3} value={f.summary} onChange={e => s("summary", e.target.value)} maxLength={2000} placeholder="Brief description of the motion"/>
      </Field>
      <FormGrid>
        <Field label="Status">
          <select value={f.status} onChange={e => s("status", e.target.value)} disabled={!!motion}>
            {MOTION_STATUSES.map(st => <option key={st} value={st}>{stageLabel(st)}</option>)}
          </select>
        </Field>
        <Field label="Date moved">
          <input type="date" value={f.movedAt} onChange={e => s("movedAt", e.target.value)}/>
        </Field>
        <Field label="Sponsor" span>
          <select value={f.sponsorId} onChange={e => s("sponsorId", e.target.value)}>
            <option value="">— Not assigned —</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.title ? `${m.title} ` : ""}{m.fullName}</option>)}
          </select>
        </Field>
      </FormGrid>
      <Field label="Publication status" span>
        <select value={f.publicationStatus} onChange={e => s("publicationStatus", e.target.value)}>
          {PUB_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={motion ? "Save changes" : "Create motion"}/>
    </>
  );
}

const STATUS_KIND: Record<string, string> = { PROPOSED: "b-draft", DEBATED: "b-committee", ADOPTED: "b-passed", REJECTED: "b-rejected", PENDING: "b-pending", WITHDRAWN: "b-rejected" };

export function MotionsSection() {
  const api = useApi(); const toast = useToast();
  const [motions, setMotions] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; motion?: any }>({ open: false });
  const [actionDrawer, setActionDrawer] = useState<{ open: boolean; motion?: any }>({ open: false });

  const load = useCallback(() => api("/admin/motions").then(setMotions).catch(() => {}), [api]);
  useEffect(() => { load(); }, [load]);

  async function togglePub(motion: any) {
    const newStatus = motion.publicationStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      await api(`/admin/motions/${motion.id}`, { method: "PATCH", body: JSON.stringify({
        reference: motion.reference, title: motion.title, summary: motion.summary,
        status: motion.status, sponsorId: motion.sponsor?.id ?? motion.sponsorId,
        movedAt: motion.movedAt, publicationStatus: newStatus
      })});
      toast(newStatus === "PUBLISHED" ? "Motion published" : "Motion set to draft"); load();
    } catch (e: any) { toast(e.message, false); }
  }

  async function deleteMotion(motion: any) {
    if (!confirm(`Delete motion "${motion.reference}"?`)) return;
    try { await api(`/admin/motions/${motion.id}`, { method: "DELETE" }); toast("Motion deleted"); load(); }
    catch (e: any) { toast(e.message, false); }
  }

  async function transitionMotion(motion: any, status: string) {
    const note = prompt(`Move "${motion.reference}" to ${stageLabel(status)}? Add a note for the lifecycle history:`);
    if (note === null) return;
    try {
      await api(`/admin/motions/${motion.id}/transition`, { method: "POST", body: JSON.stringify({ status, note }) });
      toast(`Motion moved to ${stageLabel(status)}`);
      await load();
      setActionDrawer({ open: false });
    } catch (e: any) { toast(e.message, false); }
  }

  const filtered = motions.filter(m =>
    (!statusFilter || m.status === statusFilter) &&
    (!q || m.title.toLowerCase().includes(q.toLowerCase()) || m.reference.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <>
      <SectionHead eyebrow="Motions" title="Manage Motions"
        actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> New motion</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search motions…"/>
          </div>
          <select className="btn btn-ghost" style={{ background: "#fff" }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {MOTION_STATUSES.map(s => <option key={s} value={s}>{stageLabel(s)}</option>)}
          </select>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} motion{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Reference</th><th>Title</th><th>Sponsor</th><th>Status</th><th>Publication</th><th>Date moved</th></tr></thead>
          <tbody>
            {filtered.map(m => (
              <tr key={m.id} className="row clickable-row" onClick={() => setActionDrawer({ open: true, motion: m })}>
                <td className="mono" style={{ fontSize: 12, color: "var(--gold-600)", fontWeight: 600, whiteSpace: "nowrap" }}>{m.reference}</td>
                <td style={{ fontWeight: 500, maxWidth: 300 }}><div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{m.title}</div></td>
                <td style={{ fontSize: 13 }}>{m.sponsor ? `${m.sponsor.title ? `${m.sponsor.title} ` : ""}${m.sponsor.fullName}` : "—"}</td>
                <td><span className={`badge ${STATUS_KIND[m.status] || "b-draft"}`}>{stageLabel(m.status)}</span></td>
                <td><span className={`pub-toggle ${m.publicationStatus === "PUBLISHED" ? "published" : "draft"}`}>{m.publicationStatus}</span></td>
                <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)" }}>{m.movedAt ? dateLabel(m.movedAt) : "—"}</td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={6}><EmptyState icon="gavel" message="No motions match your filters."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.motion ? "Edit motion" : "New motion"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <MotionForm motion={drawer.motion} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
      <Drawer title="Motion actions" open={actionDrawer.open} onClose={() => setActionDrawer({ open: false })}>
        {actionDrawer.motion && (
          <div className="action-panel">
            <div className="action-summary">
              <div className="mono">{actionDrawer.motion.reference}</div>
              <h3>{actionDrawer.motion.title}</h3>
              <p>{actionDrawer.motion.sponsor ? `${actionDrawer.motion.sponsor.title ? `${actionDrawer.motion.sponsor.title} ` : ""}${actionDrawer.motion.sponsor.fullName}` : "Sponsor not assigned"}</p>
              <div className="action-chips">
                <span className={`badge ${STATUS_KIND[actionDrawer.motion.status] || "b-draft"}`}>{stageLabel(actionDrawer.motion.status)}</span>
                <span className={`pub-toggle ${actionDrawer.motion.publicationStatus === "PUBLISHED" ? "published" : "draft"}`}>{actionDrawer.motion.publicationStatus}</span>
                <span>{actionDrawer.motion.movedAt ? dateLabel(actionDrawer.motion.movedAt) : "Date not set"}</span>
              </div>
            </div>

            <div className="action-group">
              <h4>Lifecycle</h4>
              <div className="action-grid">
                {(MOTION_NEXT[actionDrawer.motion.status] || []).map(status => (
                  <button key={status} className="act-btn" onClick={() => transitionMotion(actionDrawer.motion, status)}>
                    <Icon name={status === "WITHDRAWN" ? "trash" : "arrow"} size={13}/> Move to {stageLabel(status)}
                  </button>
                ))}
                {!(MOTION_NEXT[actionDrawer.motion.status] || []).length && <p>No next lifecycle action available.</p>}
              </div>
            </div>

            <div className="action-group">
              <h4>Record actions</h4>
              <div className="action-grid">
                <button className="act-btn" onClick={() => togglePub(actionDrawer.motion)}><Icon name="eye" size={13}/> {actionDrawer.motion.publicationStatus === "PUBLISHED" ? "Set to draft" : "Publish"}</button>
                <button className="act-btn" onClick={() => { setActionDrawer({ open: false }); setDrawer({ open: true, motion: actionDrawer.motion }); }}><Icon name="pencil" size={13}/> Edit motion</button>
                <button className="act-btn danger" onClick={() => { deleteMotion(actionDrawer.motion); setActionDrawer({ open: false }); }}><Icon name="trash" size={13}/> Delete motion</button>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}
