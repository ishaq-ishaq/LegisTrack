"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/klip-chrome";
import { dateLabel } from "@/lib/api";
import { useApi } from "../_hooks";
import { useToast } from "../_toast";
import { Drawer } from "../_drawer";
import { Field, FormGrid, PubToggle, SectionHead, EmptyState, DrawerFooter, PUB_OPTIONS } from "../_shared";

const SESSION_STATUS_OPTIONS = [
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "HELD", label: "Held" },
  { value: "POSTPONED", label: "Postponed" },
  { value: "CANCELLED", label: "Cancelled" }
];

function toDateTimeInput(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function SessionForm({ session, onSave, onClose }: { session?: any; onSave: () => void; onClose: () => void }) {
  const api = useApi();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [bills, setBills] = useState<any[]>([]);
  const [motions, setMotions] = useState<any[]>([]);
  const [f, setF] = useState({
    sittingNo: session?.sittingNo ?? "",
    title: session?.title ?? "",
    scheduledAt: toDateTimeInput(session?.scheduledAt || session?.heldAt),
    heldAt: toDateTimeInput(session?.heldAt),
    venue: session?.venue ?? "",
    status: session?.status ?? "SCHEDULED",
    attendanceNote: session?.attendanceNote ?? "",
    publicationStatus: session?.publicationStatus ?? "DRAFT",
    billIds: session?.relatedBills?.map((item: any) => item.billId) ?? [],
    motionIds: session?.relatedMotions?.map((item: any) => item.motionId) ?? []
  });
  const s = (k: string, v: string | string[]) => setF(p => ({ ...p, [k]: v }));

  useEffect(() => {
    Promise.all([
      api("/admin/bills").then((data: any[]) => setBills(data)).catch(() => {}),
      api("/admin/motions").then((data: any[]) => setMotions(data)).catch(() => {})
    ]);
  }, []); // eslint-disable-line

  function toggleList(key: "billIds" | "motionIds", id: string) {
    setF((prev) => {
      const current = prev[key] as string[];
      return { ...prev, [key]: current.includes(id) ? current.filter((item) => item !== id) : [...current, id] };
    });
  }

  async function save() {
    if (!f.sittingNo.trim() || !f.title.trim() || (!f.scheduledAt && !f.heldAt)) { toast("Sitting number, title and a sitting date are required", false); return; }
    setSaving(true);
    try {
      if (session) {
        await api(`/admin/sessions/${session.id}`, { method: "PATCH", body: JSON.stringify(f) });
        toast("Session updated");
      } else {
        await api("/admin/sessions", { method: "POST", body: JSON.stringify(f) });
        toast("Plenary session created");
      }
      onSave();
    } catch (e: any) { toast(e.message || "Save failed", false); }
    finally { setSaving(false); }
  }

  return (
    <>
      <FormGrid>
        <Field label="Sitting number">
          <input value={f.sittingNo} onChange={e => s("sittingNo", e.target.value)} minLength={2} maxLength={80} required placeholder="KSHA/9/025"/>
        </Field>
        <Field label="Session status">
          <select value={f.status} onChange={e => s("status", e.target.value)}>
            {SESSION_STATUS_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </Field>
      </FormGrid>
      <FormGrid>
        <Field label="Scheduled date/time">
          <input type="datetime-local" value={f.scheduledAt} onChange={e => s("scheduledAt", e.target.value)} required={!f.heldAt}/>
        </Field>
        <Field label="Date/time held">
          <input type="datetime-local" value={f.heldAt} onChange={e => s("heldAt", e.target.value)}/>
        </Field>
      </FormGrid>
      <Field label="Session title" span>
        <input value={f.title} onChange={e => s("title", e.target.value)} minLength={3} maxLength={200} required placeholder="Plenary sitting, 17 April 2026"/>
      </Field>
      <Field label="Venue" span>
        <input value={f.venue} onChange={e => s("venue", e.target.value)} maxLength={160} placeholder="Assembly Chamber"/>
      </Field>
      <Field label="Attendance note" span>
        <textarea rows={2} value={f.attendanceNote} onChange={e => s("attendanceNote", e.target.value)} maxLength={1000} placeholder="37 of 47 members present"/>
      </Field>
      <FormGrid>
        <Field label="Bills considered">
          <div className="ad-check-list">
            {bills.map(bill => (
              <label key={bill.id} className="ad-check-row">
                <input type="checkbox" checked={f.billIds.includes(bill.id)} onChange={() => toggleList("billIds", bill.id)}/>
                <span><strong>{bill.billNo}</strong> {bill.title}</span>
              </label>
            ))}
            {!bills.length && <span className="muted">No bills in this assembly yet.</span>}
          </div>
        </Field>
        <Field label="Motions considered">
          <div className="ad-check-list">
            {motions.map(motion => (
              <label key={motion.id} className="ad-check-row">
                <input type="checkbox" checked={f.motionIds.includes(motion.id)} onChange={() => toggleList("motionIds", motion.id)}/>
                <span><strong>{motion.reference}</strong> {motion.title}</span>
              </label>
            ))}
            {!motions.length && <span className="muted">No motions in this assembly yet.</span>}
          </div>
        </Field>
      </FormGrid>
      <Field label="Publication status" span>
        <select value={f.publicationStatus} onChange={e => s("publicationStatus", e.target.value)}>
          {PUB_OPTIONS.slice(0, 2).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <DrawerFooter onClose={onClose} onSave={save} saving={saving} label={session ? "Save changes" : "Create session"}/>
    </>
  );
}

export function SessionsSection() {
  const api = useApi(); const toast = useToast();
  const [sessions, setSessions] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [drawer, setDrawer] = useState<{ open: boolean; session?: any }>({ open: false });

  const load = useCallback(() => api("/admin/sessions").then(setSessions).catch(() => {}), [api]);
  useEffect(() => { load(); }, [load]);

  async function deleteSession(s: any) {
    if (!confirm(`Delete session "${s.sittingNo}"?`)) return;
    try { await api(`/admin/sessions/${s.id}`, { method: "DELETE" }); toast("Session deleted"); load(); }
    catch (e: any) { toast(e.message, false); }
  }

  const filtered = sessions.filter(s => !q || s.title.toLowerCase().includes(q.toLowerCase()) || s.sittingNo.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <SectionHead eyebrow="Plenary" title="Plenary Sessions"
        actions={<button className="btn btn-primary" onClick={() => setDrawer({ open: true })}><Icon name="plus" size={14}/> New session</button>}
      />
      <div className="card" style={{ overflow: "hidden" }}>
        <div className="ad-toolbar">
          <div className="search" style={{ flex: "1 1 200px" }}>
            <Icon name="search" size={14}/>
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search sessions…"/>
          </div>
          <span style={{ fontSize: 12.5, color: "var(--ink-500)", marginLeft: "auto" }}>{filtered.length} session{filtered.length !== 1 ? "s" : ""}</span>
        </div>
        <table className="tbl">
          <thead><tr><th>Sitting no.</th><th>Title</th><th>Business</th><th>Calendar date</th><th>Venue</th><th>Session</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {filtered.map(s => (
              <tr key={s.id} className="row">
                <td className="mono" style={{ fontSize: 12, color: "var(--ink-500)", whiteSpace: "nowrap" }}>{s.sittingNo}</td>
                <td style={{ fontWeight: 500 }}>{s.title}</td>
                <td style={{ fontSize: 12.5, color: "var(--ink-500)" }}>
                  {(s.relatedBills?.length || s.relatedMotions?.length)
                    ? `${s.relatedBills?.length || 0} bill${(s.relatedBills?.length || 0) === 1 ? "" : "s"}, ${s.relatedMotions?.length || 0} motion${(s.relatedMotions?.length || 0) === 1 ? "" : "s"}`
                    : "—"}
                </td>
                <td className="mono" style={{ fontSize: 12, whiteSpace: "nowrap" }}>{dateLabel(s.scheduledAt || s.heldAt)}</td>
                <td style={{ fontSize: 13 }}>{s.venue || "—"}</td>
                <td style={{ fontSize: 13 }}>{(s.status || "SCHEDULED").replace("_", " ")}</td>
                <td><PubToggle status={s.publicationStatus} onClick={async () => {
                  const newStatus = s.publicationStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
                  try {
                    await api(`/admin/sessions/${s.id}`, { method: "PATCH", body: JSON.stringify({ sittingNo: s.sittingNo, title: s.title, scheduledAt: s.scheduledAt, heldAt: s.heldAt, venue: s.venue, status: s.status, attendanceNote: s.attendanceNote, publicationStatus: newStatus }) });
                    toast(newStatus === "PUBLISHED" ? "Published" : "Set to draft"); load();
                  } catch (e: any) { toast(e.message, false); }
                }}/></td>
                <td>
                  <div className="row-actions">
                    <button className="act-btn" onClick={() => setDrawer({ open: true, session: s })}><Icon name="pencil" size={13}/> Edit</button>
                    <button className="act-btn danger" onClick={() => deleteSession(s)}><Icon name="trash" size={13}/> Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={8}><EmptyState icon="calendar" message="No plenary sessions recorded yet."/></td></tr>}
          </tbody>
        </table>
      </div>
      <Drawer title={drawer.session ? "Edit session" : "New plenary session"} open={drawer.open} onClose={() => setDrawer({ open: false })}>
        <SessionForm session={drawer.session} onSave={() => { setDrawer({ open: false }); load(); }} onClose={() => setDrawer({ open: false })}/>
      </Drawer>
    </>
  );
}
