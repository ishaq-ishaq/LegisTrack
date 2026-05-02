"use client";

import React from "react";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { clientFetch, dateLabel, stageLabel } from "@/lib/api";

const kind = (status?: string) => status === "CONCLUDED" ? "passed" : status === "CANCELLED" ? "rejected" : status === "ONGOING" ? "committee" : "pending";

export default function HearingsPage() {
  const [hearings, setHearings] = React.useState<any[]>([]);
  const [filter, setFilter] = React.useState("all");
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    clientFetch<any[]>("/public/hearings").then(setHearings).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = hearings.filter((h) => filter === "all" || h.status === filter);

  return (
    <div className="page">
      <TopStrip/>
      <Header active="hearings"/>
      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb"><a href="/">Home</a> <Icon name="chevR" size={12}/> <span>Public Hearings</span></nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">Public Hearings</h1>
              <p className="pg-sub">Follow committee hearings and submit memoranda on published legislative business.</p>
            </div>
          </div>
        </div>
      </div>
      <main className="hearings-main">
        <div className="mo-tabs">
          {["all", "SCHEDULED", "ONGOING", "CONCLUDED"].map(item => (
            <button key={item} className={`mo-tab ${filter === item ? "on" : ""}`} onClick={() => setFilter(item)}>
              {item === "all" ? "All" : stageLabel(item)}
            </button>
          ))}
        </div>
        {loading ? (
          <div className="ad-empty"><Icon name="clock" size={32}/><p>Loading public hearings...</p></div>
        ) : (
          <div className="hearing-list">
            {filtered.map(h => (
              <a href={`/hearings/${h.id}`} key={h.id} className="hearing-card card">
                <div className="hearing-date">
                  <Icon name="calendar" size={20}/>
                  <span>{dateLabel(h.startsAt)}</span>
                </div>
                <div>
                  <h2>{h.title}</h2>
                  <p>{h.committee?.name || "Committee"} · {h.venue || "Venue to be announced"}</p>
                  <div className="hearing-meta">
                    {h.bill && <span>{h.bill.billNo}</span>}
                    {h.motion && <span>{h.motion.reference}</span>}
                    <span>{h._count?.submissions || 0} submission{h._count?.submissions === 1 ? "" : "s"}</span>
                  </div>
                </div>
                <Status kind={kind(h.status)}>{stageLabel(h.status)}</Status>
              </a>
            ))}
            {!filtered.length && <div className="ad-empty"><Icon name="calendar" size={32}/><p>No public hearings match this view.</p></div>}
          </div>
        )}
      </main>
      <Footer/>
    </div>
  );
}
