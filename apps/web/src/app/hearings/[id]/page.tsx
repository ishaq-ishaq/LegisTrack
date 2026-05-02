"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { API_URL, clientFetch, dateLabel, stageLabel } from "@/lib/api";
import { getPublicUser, publicAccountFetch } from "@/lib/public-account";

const kind = (status?: string) => status === "CONCLUDED" ? "passed" : status === "CANCELLED" ? "rejected" : status === "ONGOING" ? "committee" : "pending";

function SubmitModal({ hearing, onClose }: { hearing: any; onClose: () => void }) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const user = getPublicUser();

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) { router.push("/account"); return; }
    setSaving(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      await publicAccountFetch(`/hearings/${hearing.id}/submissions`, { method: "POST", body: form });
      setMessage("Memorandum submitted successfully.");
      setTimeout(onClose, 900);
    } catch (e: any) {
      setMessage(e.message || "Could not submit memorandum");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="doc-modal-backdrop" onMouseDown={onClose}>
      <div className="doc-modal hearing-submit-modal" onMouseDown={e => e.stopPropagation()}>
        <button className="doc-modal-close" onClick={onClose} aria-label="Close"><Icon name="x" size={22}/></button>
        <h2>Submit Memorandum</h2>
        <form className="hearing-submit-form" onSubmit={submit}>
          <label><span>Subject</span><input name="subject" minLength={3} maxLength={160} required/></label>
          <label><span>Organization (optional)</span><input name="organization" maxLength={160}/></label>
          <label><span>Phone (optional)</span><input name="phone" maxLength={40}/></label>
          <label><span>Memorandum</span><textarea name="body" minLength={20} maxLength={10000} rows={6} required/></label>
          <label><span>PDF attachment (optional)</span><input name="file" type="file" accept="application/pdf,.pdf"/></label>
          {message && <p className="sub-error">{message}</p>}
          <button className="btn btn-primary" disabled={saving}>{saving ? "Submitting..." : "Submit"}</button>
        </form>
      </div>
    </div>
  );
}

export default function HearingDetailPage() {
  const params = useParams<{ id: string }>();
  const [hearing, setHearing] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);
  const [modal, setModal] = React.useState(false);

  React.useEffect(() => {
    clientFetch<any>(`/public/hearings/${params.id}`).then(setHearing).catch(() => setHearing(null)).finally(() => setLoading(false));
  }, [params.id]);

  const closed = hearing?.registrationStatus !== "OPEN" || (hearing?.submissionDeadline && new Date(hearing.submissionDeadline).getTime() < Date.now());

  return (
    <div className="page">
      <TopStrip/>
      <Header active="hearings"/>
      {loading ? (
        <div className="ad-empty" style={{ padding: 80 }}><Icon name="clock" size={34}/><p>Loading hearing...</p></div>
      ) : !hearing ? (
        <div className="ad-empty" style={{ padding: 80 }}><Icon name="alert" size={34}/><p>Public hearing not found.</p></div>
      ) : (
        <>
          <div className="pg-head">
            <div className="pg-head-inner">
              <nav className="breadcrumb"><a href="/">Home</a> <Icon name="chevR" size={12}/> <a href="/hearings">Public Hearings</a> <Icon name="chevR" size={12}/> <span>{hearing.title}</span></nav>
              <div className="pg-title-row">
                <div>
                  <h1 className="serif">{hearing.title}</h1>
                  <p className="pg-sub">{hearing.committee?.name} · {hearing.venue || "Venue to be announced"}</p>
                </div>
                <Status kind={kind(hearing.status)}>{stageLabel(hearing.status)}</Status>
              </div>
            </div>
          </div>
          <main className="hearing-detail-main">
            <section className="card bd-section">
              <div className="bd-section-head"><h2 className="serif">Hearing Details</h2></div>
              <div className="hearing-detail-grid">
                <div><span>Date</span><strong>{dateLabel(hearing.startsAt)}</strong></div>
                <div><span>Submission deadline</span><strong>{hearing.submissionDeadline ? dateLabel(hearing.submissionDeadline) : "Not specified"}</strong></div>
                <div><span>Committee</span><strong>{hearing.committee?.name}</strong></div>
                <div><span>Submissions</span><strong>{closed ? "Closed" : "Open"}</strong></div>
              </div>
              {hearing.notes && <p className="hearing-notes">{hearing.notes}</p>}
              <div className="hearing-links">
                {hearing.bill && <a href={`/bills/${hearing.bill.id}`}>{hearing.bill.billNo} · {hearing.bill.title}</a>}
                {hearing.motion && <a href={`/motions?q=${encodeURIComponent(hearing.motion.reference)}`}>{hearing.motion.reference} · {hearing.motion.title}</a>}
              </div>
            </section>
            <aside className="card hearing-action-card">
              <h2>Public Participation</h2>
              <p>Logged-in constituents can submit a private memorandum for committee review.</p>
              <button className="btn btn-primary" disabled={closed} onClick={() => getPublicUser() ? setModal(true) : location.assign("/account")}>
                <Icon name="doc" size={16}/> {closed ? "Submissions Closed" : "Submit Memorandum"}
              </button>
              {!!hearing.documents?.length && (
                <div className="hearing-docs">
                  <strong>Documents</strong>
                  {hearing.documents.map((doc: any) => <a key={doc.id} href={`${API_URL}${doc.url}`} target="_blank" rel="noreferrer">{doc.title}</a>)}
                </div>
              )}
            </aside>
          </main>
          {modal && <SubmitModal hearing={hearing} onClose={() => setModal(false)}/>}
        </>
      )}
      <Footer/>
    </div>
  );
}
