"use client";

import React from "react";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { clientFetch, dateLabel, sponsorName, stageLabel } from "@/lib/api";

const STATUS_KIND: Record<string, string> = { PROPOSED: "draft", PENDING: "draft", DEBATED: "committee", ADOPTED: "passed", REJECTED: "rejected", WITHDRAWN: "rejected" };

const Motions = () => {
  const [status, setStatus] = React.useState("All");
  const [q, setQ] = React.useState("");
  const [motions, setMotions] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    clientFetch<any[]>("/public/motions").then((data) => {
      setMotions(data.map((m) => ({
        id: m.id,
        n: m.reference?.replace(/^M\//, "") || m.reference,
        title: m.title,
        sponsor: sponsorName(m.sponsor),
        category: "Motion",
        date: dateLabel(m.movedAt || m.updatedAt),
        status: m.status === "PENDING" ? "PROPOSED" : m.status,
        summary: m.summary || "Published motion record from the Katsina State House of Assembly."
      })));
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = motions.filter(m =>
    (status === "All" || m.status === status) &&
    (q === "" || m.title.toLowerCase().includes(q.toLowerCase()) || m.sponsor.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="page">
      <TopStrip/>
      <Header active="motions"/>

      <div className="pg-head">
        <div className="pg-head-inner">
          <nav className="breadcrumb">
            <a href="/">Home</a> <Icon name="chevR" size={12}/> <span>Motions</span>
          </nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">Motions</h1>
              <p className="pg-sub">{motions.length.toLocaleString("en-NG")} published motions in the system.</p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-ghost"><Icon name="download" size={16}/> Export</button>
              <button className="btn btn-gold"><Icon name="bell" size={16}/> Subscribe</button>
            </div>
          </div>
        </div>
      </div>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px 32px" }}>
        <div className="mo-tabs">
          {["All","PROPOSED","DEBATED","ADOPTED","REJECTED"].map(t => (
            <button key={t} className={`mo-tab ${status === t ? "on" : ""}`} onClick={() => setStatus(t)}>
              {t === "All" ? "All" : stageLabel(t)} <span className="mo-tab-n">{t === "All" ? motions.length : motions.filter(m => m.status === t).length}</span>
            </button>
          ))}
          <div className="mo-filters">
            <div className="search" style={{ padding: "6px 12px", minWidth: 200 }}>
              <Icon name="search" size={14}/>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search motions or sponsors…"/>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="ad-empty" style={{ padding: "60px 0" }}><Icon name="clock" size={32}/><p>Loading motions…</p></div>
        ) : (
          <div className="mo-list">
            {filtered.length ? filtered.map(m => (
              <div key={m.id || m.n} className="mo-card card">
                <div className="mo-num mono">M/{m.n}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="mo-head">
                    <h3 className="serif mo-title">{m.title}</h3>
                    <Status kind={STATUS_KIND[m.status] || "draft"}>{stageLabel(m.status)}</Status>
                  </div>
                  <p className="mo-summary">{m.summary}</p>
                  <div className="mo-meta">
                    <span><Icon name="user" size={13}/> {m.sponsor}</span>
                    <span className="divider-dot"/>
                    <span className="mono"><Icon name="calendar" size={13}/> {m.date}</span>
                  </div>
                </div>
              </div>
            )) : (
              <div className="ad-empty" style={{ padding: "60px 0" }}>
                <Icon name="gavel" size={32}/>
                <p>{q || status !== "All" ? "No motions match your filters." : "No motions published yet."}</p>
              </div>
            )}
          </div>
        )}
      </main>
      <Footer/>
    </div>
  );
};

export default Motions;
