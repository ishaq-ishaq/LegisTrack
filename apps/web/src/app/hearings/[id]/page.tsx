"use client";

import React from "react";
import { useParams, useRouter } from "next/navigation";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { API_URL, clientFetch, dateLabel } from "@/lib/api";
import { getPublicUser, publicAccountFetch } from "@/lib/public-account";
import { useI18n } from "@/lib/i18n";

const kind = (status?: string) => status === "CONCLUDED" ? "passed" : status === "CANCELLED" ? "rejected" : status === "ONGOING" ? "committee" : "pending";

function SubmitModal({ hearing, onClose }: { hearing: any; onClose: () => void }) {
  const { t } = useI18n();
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
      setMessage(t("hearing.submit.success"));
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
        <h2>{t("hearing.submit.title")}</h2>
        <form className="hearing-submit-form" onSubmit={submit}>
          <label><span>{t("hearing.submit.subject")}</span><input name="subject" minLength={3} maxLength={160} required/></label>
          <label><span>{t("hearing.submit.organization")}</span><input name="organization" maxLength={160}/></label>
          <label><span>{t("hearing.submit.phone")}</span><input name="phone" maxLength={40}/></label>
          <label><span>{t("hearing.submit.memorandum")}</span><textarea name="body" minLength={20} maxLength={10000} rows={6} required/></label>
          <label><span>{t("hearing.submit.pdf")}</span><input name="file" type="file" accept="application/pdf,.pdf"/></label>
          {message && <p className="sub-error">{message}</p>}
          <button className="btn btn-primary" disabled={saving}>{saving ? t("hearing.submit.submitting") : t("hearing.submit.submit")}</button>
        </form>
      </div>
    </div>
  );
}

export default function HearingDetailPage() {
  const { t } = useI18n();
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
        <div className="ad-empty" style={{ padding: 80 }}><Icon name="clock" size={34}/><p>{t("hearing.loading")}</p></div>
      ) : !hearing ? (
        <div className="ad-empty" style={{ padding: 80 }}><Icon name="alert" size={34}/><p>{t("hearing.notFound")}</p></div>
      ) : (
        <>
          <div className="pg-head">
            <div className="pg-head-inner">
              <nav className="breadcrumb">
                <a href="/">Home</a> <Icon name="chevR" size={12}/>
                <a href="/hearings">{t("hearings.title")}</a> <Icon name="chevR" size={12}/>
                <span>{hearing.title}</span>
              </nav>
              <div className="pg-title-row">
                <div>
                  <h1 className="serif">{hearing.title}</h1>
                  <p className="pg-sub">{hearing.committee?.name} · {hearing.venue || t("hearing.venueToBeAnnounced")}</p>
                </div>
                {(() => {
                  const stageKey = `stage.${hearing.status}` as Parameters<typeof t>[0];
                  return <Status kind={kind(hearing.status)}>{t(stageKey)}</Status>;
                })()}
              </div>
            </div>
          </div>
          <main className="hearing-detail-main">
            <section className="card bd-section">
              <div className="bd-section-head"><h2 className="serif">{t("hearing.details")}</h2></div>
              <div className="hearing-detail-grid">
                <div><span>{t("hearing.date")}</span><strong>{dateLabel(hearing.startsAt)}</strong></div>
                <div><span>{t("hearing.submissionDeadline")}</span><strong>{hearing.submissionDeadline ? dateLabel(hearing.submissionDeadline) : t("hearing.notSpecified")}</strong></div>
                <div><span>{t("hearing.committee")}</span><strong>{hearing.committee?.name}</strong></div>
                <div><span>{t("hearing.submissions")}</span><strong>{closed ? t("hearing.closed") : t("hearing.open")}</strong></div>
              </div>
              {hearing.notes && <p className="hearing-notes">{hearing.notes}</p>}
              <div className="hearing-links">
                {hearing.bill && <a href={`/bills/${hearing.bill.id}`}>{hearing.bill.billNo} · {hearing.bill.title}</a>}
                {hearing.motion && <a href={`/motions?q=${encodeURIComponent(hearing.motion.reference)}`}>{hearing.motion.reference} · {hearing.motion.title}</a>}
              </div>
            </section>
            <aside className="card hearing-action-card">
              <h2>{t("hearing.publicParticipation")}</h2>
              <p>{t("hearing.publicParticipationDesc")}</p>
              <button className="btn btn-primary" disabled={closed} onClick={() => getPublicUser() ? setModal(true) : location.assign("/account")}>
                <Icon name="doc" size={16}/> {closed ? t("hearing.submissionsClosed") : t("hearing.submitMemo")}
              </button>
              {!!hearing.documents?.length && (
                <div className="hearing-docs">
                  <strong>{t("hearing.documents")}</strong>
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
