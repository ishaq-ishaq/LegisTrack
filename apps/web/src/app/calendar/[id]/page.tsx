"use client";

import React from "react";
import { useParams } from "next/navigation";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { clientFetch, dateLabel, stageLabel } from "@/lib/api";

const statusKind = (status?: string) => status === "HELD" ? "passed" : status === "CANCELLED" ? "rejected" : status === "POSTPONED" ? "committee" : "pending";

function DocumentLink({ document }: { document: any }) {
  return (
    <a href={document.url} target="_blank" rel="noreferrer" className="doc-mini">
      <Icon name="doc" size={16}/>
      <span>{document.title || document.originalName}</span>
    </a>
  );
}

export default function SittingDetailPage() {
  const params = useParams<{ id: string }>();
  const [session, setSession] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    clientFetch<any>(`/public/sessions/${params.id}`)
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="page">
        <TopStrip/><Header active="calendar"/>
        <main className="pg-main"><div className="ad-empty"><Icon name="clock" size={32}/><p>Loading sitting...</p></div></main>
        <Footer/>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="page">
        <TopStrip/><Header active="calendar"/>
        <main className="pg-main"><div className="ad-empty"><Icon name="calendar" size={32}/><p>Sitting not found.</p></div></main>
        <Footer/>
      </div>
    );
  }

  const documents = [
    ...(session.documents || []),
    ...(session.orderPapers || []).flatMap((item: any) => item.documents || []),
    ...(session.proceedings || []).flatMap((item: any) => item.documents || [])
  ];

  return (
    <div className="page">
      <TopStrip/>
      <Header active="calendar"/>
      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb"><a href="/">Home</a> <Icon name="chevR" size={12}/> <a href="/calendar">Sitting Calendar</a> <Icon name="chevR" size={12}/> <span>{session.sittingNo}</span></nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">{session.title}</h1>
              <p className="pg-sub">{session.sittingNo} · {dateLabel(session.scheduledAt || session.heldAt)} · {session.venue || "Venue to be announced"}</p>
            </div>
            <Status kind={statusKind(session.status)}>{stageLabel(session.status)}</Status>
          </div>
        </div>
      </div>

      <main className="pg-main">
        <div className="bd-grid">
          <section className="card bd-main">
            <div className="bd-section">
              <div className="bd-section-head"><h2 className="serif">Legislative business</h2></div>
              <div className="calendar-business-grid">
                <div>
                  <h3>Bills</h3>
                  {(session.relatedBills || []).length ? session.relatedBills.map((item: any) => (
                    <a key={item.id} href={`/bills/${item.bill.id}`} className="calendar-business-item">
                      <strong>{item.bill.billNo}</strong>
                      <span>{item.bill.title}</span>
                    </a>
                  )) : <p className="muted">No bills linked to this sitting.</p>}
                </div>
                <div>
                  <h3>Motions</h3>
                  {(session.relatedMotions || []).length ? session.relatedMotions.map((item: any) => (
                    <a key={item.id} href="/motions" className="calendar-business-item">
                      <strong>{item.motion.reference}</strong>
                      <span>{item.motion.title}</span>
                    </a>
                  )) : <p className="muted">No motions linked to this sitting.</p>}
                </div>
              </div>
            </div>
          </section>

          <aside className="card bd-side">
            <div className="bd-side-section">
              <h3>Documents</h3>
              <div className="doc-mini-list">
                {documents.length ? documents.map((document: any) => <DocumentLink key={document.id} document={document}/>) : <p className="muted">No published documents yet.</p>}
              </div>
            </div>
            {session.attendanceNote && (
              <div className="bd-side-section">
                <h3>Attendance</h3>
                <p>{session.attendanceNote}</p>
              </div>
            )}
          </aside>
        </div>
      </main>
      <Footer/>
    </div>
  );
}
