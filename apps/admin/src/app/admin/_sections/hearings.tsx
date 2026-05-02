"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { dateLabel } from "@/lib/api";
import { useApi } from "../_hooks";
import { useToast } from "../_toast";
import { Drawer } from "../_drawer";
import { EmptyState, Field, FormGrid, PubToggle, SectionHead, DrawerFooter } from "../_shared";

const HEARING_TYPES = ["PUBLIC_HEARING", "STAKEHOLDER_ENGAGEMENT", "INVESTIGATIVE_HEARING"];
const HEARING_STATUSES = ["SCHEDULED", "ONGOING", "CONCLUDED", "CANCELLED"];
const SUB_STATUSES = ["RECEIVED", "REVIEWED", "ACCEPTED", "REJECTED"];
const label = (value?: string) => (value || "").toLowerCase().replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

function HearingForm({ hearing, onSave, onClose }: { hearing?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [committees, setCommittees] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [motions, setMotions] = useState<any[]>([]);
  const [f, setF] = useState({
    title: hearing?.title ?? "",
    committeeId: hearing?.committeeId ?? "",
    billId: hearing?.billId ?? "",
    motionId: hearing?.motionId ?? "",
    type: hearing?.type ?? "PUBLIC_HEARING",
    status: hearing?.status ?? "SCHEDULED",
    venue: hearing?.venue ?? "",
    startsAt: hearing?.startsAt ? hearing.startsAt.slice(0, 16) : "",
    endsAt: hearing?.endsAt ? hearing.endsAt.slice(0, 16) : "",
    submissionDeadline: hearing?.submissionDeadline ? hearing.submissionDeadline.slice(0, 16) : "",
    registrationStatus: hearing?.registrationStatus ?? "OPEN",
    publicationStatus: hearing?.publicationStatus ?? "DRAFT",
    notes: hearing?.notes ?? ""
  });
  const s = (k: string, v: string) => setF(p => ({ ...p, [k]: v }));

  useEffect(() => {
    Promise.all([
      api("/admin/committees").then(setCommittees).catch(() => {}),
      api("/admin/bills").then(setBills).catch(() => {}),
      api("/admin/motions").then(setMotions).catch(() => {})
    ]);
  }, []); // eslint-disable-line

  async function save() {
    if (!f.title.trim() || !f.committeeId || !f.startsAt) {
      toast("Title, committee, and start date are required", false);
      return;
    }
    if (f.endsAt && new Date(f.endsAt) < new Date(f.startsAt)) {
      toast("End date cannot be before start date", false);
      return;
    }
    if (f.submissionDeadline && new Date(f.submissionDeadline) > new Date(f.startsAt)) {
      toast("Submission deadline cannot be after the hearing starts", false);
      return;
    }
    setSaving(true);
    try {
      if (hearing) {
        await api(`/admin/hearings/${hearing.id}`, { method: "PATCH", body: JSON.stringify(f) });
        toast("Public hearing updated");
      } else {
        await api("/admin/hearings", { method: "POST", body: JSON.stringify(f) });
        toast("Public hearing created");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <Field label="Hearing title" span><input value={f.title} onChange={e => s("title", e.target.value)} minLength={3} maxLength={220} required placeholder="Public hearing on..."/></Field>
      <FormGrid>
        <Field label="Committee">
          <select value={f.committeeId} onChange={e => s("committeeId", e.target.value)} required>
            <option value="">Select committee</option>
            {committees.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Hearing type">
          <select value={f.type} onChange={e => s("type", e.target.value)}>{HEARING_TYPES.map(v => <option key={v} value={v}>{label(v)}</option>)}</select>
        </Field>
        <Field label="Related bill">
          <select value={f.billId} onChange={e => s("billId", e.target.value)}>
            <option value="">Not linked</option>
            {bills.map(b => <option key={b.id} value={b.id}>{b.billNo} · {b.title}</option>)}
          </select>
        </Field>
        <Field label="Related motion">
          <select value={f.motionId} onChange={e => s("motionId", e.target.value)}>
            <option value="">Not linked</option>
            {motions.map(m => <option key={m.id} value={m.id}>{m.reference} · {m.title}</option>)}
          </select>
        </Field>
        <Field label="Starts"><input type="datetime-local" value={f.startsAt} onChange={e => s("startsAt", e.target.value)} required/></Field>
        <Field label="Ends"><input type="datetime-local" value={f.endsAt} onChange={e => s("endsAt", e.target.value)}/></Field>
        <Field label="Submission deadline"><input type="datetime-local" value={f.submissionDeadline} onChange={e => s("submissionDeadline", e.target.value)}/></Field>
        <Field label="Venue"><input value={f.venue} onChange={e => s("venue", e.target.value)} maxLength={240} placeholder="Assembly complex, Katsina"/></Field>
        <Field label="Status"><select value={f.status} onChange={e => s("status", e.target.value)}>{HEARING_STATUSES.map(v => <option key={v} value={v}>{label(v)}</option>)}</select></Field>
        <Field label="Submissions"><select value={f.registrationStatus} onChange={e => s("registrationStatus", e.target.value)}><option value="OPEN">Open</option><option value="CLOSED">Closed</option></select></Field>
      </FormGrid>
      <Field label="Notes" span><textarea rows={3} value={f.notes} onChange={e => s("notes", e.target.value)} maxLength={2000} placeholder="Public details and participation instructions"/></Field>
      <Field label="Publication status" span><select value={f.publicationStatus} onChange={e => s("publicationStatus", e.target.value)}><option value="DRAFT">Draft</option><option value="PUBLISHED">Published</option></select></Field>
      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={hearing ? "Save changes" : "Create hearing"}/>
    </>
  );
}

function SubmissionsDrawer({ hearing, open, onClose }: { hearing?: any; open: boolean; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [items, setItems] = useState<any[]>([]);
  const load = useCallback(() => {
    if (!hearing) return;
    api(`/admin/hearing-submissions?hearingId=${hearing.id}`).then(setItems).catch(() => {});
  }, [api, hearing]);
  useEffect(() => { if (open) load(); }, [open, load]);

  async function update(item: any, status: string) {
    await api(`/admin/hearing-submissions/${item.id}`, { method: "PATCH", body: JSON.stringify({ status }) });
    toast("Submission updated");
    load();
  }

  return (
    <Drawer title="Hearing submissions" open={open} onClose={onClose}>
      <div className="hearing-sub-list">
        {items.map(item => (
          <div key={item.id} className="hearing-sub-item">
            <div>
              <strong>{item.subject}</strong>
              <p>{item.submitterName} · {item.email} · {dateLabel(item.createdAt)}</p>
              <p>{item.body}</p>
              {item.document && <a href={`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"}${item.document.url}`} target="_blank" rel="noreferrer">View PDF memorandum</a>}
            </div>
            <select value={item.status} onChange={e => update(item, e.target.value)}>
              {SUB_STATUSES.map(v => <option key={v} value={v}>{label(v)}</option>)}
            </select>
          </div>
        ))}
        {!items.length && <EmptyState icon="doc" message="No memoranda submitted yet."/>}
      </div>
    </Drawer>
  );
}

export function HearingsSection() {
  const api = useApi(); const toast = useToast();
  const [hearings, setHearings] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; hearing?: any }>({ open: false });
  const [subDrawer, setSubDrawer] = useState<{ open: boolean; hearing?: any }>({ open: false });
  const load = useCallback(() => api("/admin/hearings").then(setHearings).catch(() => {}), [api]);
  useEffect(() => { load(); }, [load]);

  async function remove(hearing: any) {
    if (!confirm(`Delete "${hearing.title}"?`)) return;
    await api(`/admin/hearings/${hearing.id}`, { method: "DELETE" });
    toast("Public hearing deleted");
    load();
  }

  const filtered = hearings.filter(h => !q || h.title.toLowerCase().includes(q.toLowerCase()) || h.committee?.name?.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <SectionHead eyebrow="Participation" title="Public Hearings" actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> New hearing</button>}/>
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 220px" }}><Icon name="search" size={14}/><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search hearings…"/></div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} hearing{filtered.length === 1 ? "" : "s"}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Title</th><th>Committee</th><th>Linked item</th><th>Date</th><th>Submissions</th><th>Status</th><th>Publication</th><th></th></tr></thead>
          <tbody>
            {filtered.map(h => (
              <tr key={h.id} className="row">
                <td style={{ fontWeight: 600 }}>{h.title}<div className="mono" style={{ fontSize: 11.5, color: "var(--ink-500)" }}>{label(h.type)}</div></td>
                <td>{h.committee?.name || "—"}</td>
                <td>{h.bill ? h.bill.billNo : h.motion ? h.motion.reference : "—"}</td>
                <td className="mono" style={{ fontSize: 12 }}>{dateLabel(h.startsAt)}</td>
                <td><button className="act-btn" onClick={() => setSubDrawer({ open: true, hearing: h })}>{h._count?.submissions || 0} submissions</button></td>
                <td>{label(h.status)}</td>
                <td><PubToggle status={h.publicationStatus} onClick={async () => {
                  const next = h.publicationStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
                  await api(`/admin/hearings/${h.id}`, { method: "PATCH", body: JSON.stringify({ ...h, publicationStatus: next }) });
                  toast(next === "PUBLISHED" ? "Published" : "Set to draft"); load();
                }}/></td>
                <td><div className="row-actions"><button className="act-btn" onClick={() => setDrawer({ open: true, hearing: h })}><Icon name="pencil" size={13}/> Edit</button><button className="act-btn danger" onClick={() => remove(h)}><Icon name="trash" size={13}/> Delete</button></div></td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={8}><EmptyState icon="calendar" message="No public hearings yet."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.hearing ? "Edit public hearing" : "New public hearing"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <HearingForm hearing={drawer.hearing} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
      <SubmissionsDrawer hearing={subDrawer.hearing} open={subDrawer.open} onClose={() => setSubDrawer({ open: false })}/>
    </>
  );
}
