"use client";

import React from "react";
import { Footer, Header, Icon, Status, TopStrip } from "@/components/klip-chrome";
import { clientFetch, dateLabel, sponsorName } from "@/lib/api";
import { useI18n } from "@/lib/i18n";

const STATUS_KIND: Record<string, string> = { PROPOSED: "draft", PENDING: "draft", DEBATED: "committee", ADOPTED: "passed", REJECTED: "rejected", WITHDRAWN: "rejected" };

const Motions = () => {
  const { t } = useI18n();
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
            <a href="/">Home</a> <Icon name="chevR" size={12}/> <span>{t("motions.title")}</span>
          </nav>
          <div className="pg-title-row">
            <div>
              <h1 className="serif">{t("motions.title")}</h1>
              <p className="pg-sub">{motions.length.toLocaleString("en-NG")} {t("motions.publishedSuffix")}</p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-ghost"><Icon name="download" size={16}/> {t("motions.export")}</button>
              <button className="btn btn-gold"><Icon name="bell" size={16}/> {t("motions.subscribe")}</button>
            </div>
          </div>
        </div>
      </div>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 24px 32px" }}>
        <div className="mo-tabs">
          {["All","PROPOSED","DEBATED","ADOPTED","REJECTED"].map(tab => {
            const stageKey = `stage.${tab}` as Parameters<typeof t>[0];
            return (
              <button key={tab} className={`mo-tab ${status === tab ? "on" : ""}`} onClick={() => setStatus(tab)}>
                {tab === "All" ? t("motions.tabAll") : t(stageKey)}{" "}
                <span className="mo-tab-n">{tab === "All" ? motions.length : motions.filter(m => m.status === tab).length}</span>
              </button>
            );
          })}
          <div className="mo-filters">
            <div className="search" style={{ padding: "6px 12px", minWidth: 200 }}>
              <Icon name="search" size={14}/>
              <input value={q} onChange={e => setQ(e.target.value)} placeholder={t("motions.searchPlaceholder")}/>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="ad-empty" style={{ padding: "60px 0" }}><Icon name="clock" size={32}/><p>{t("motions.loading")}</p></div>
        ) : (
          <div className="mo-list">
            {filtered.length ? filtered.map(m => {
              const stageKey = `stage.${m.status}` as Parameters<typeof t>[0];
              return (
                <div key={m.id || m.n} className="mo-card card">
                  <div className="mo-num mono">M/{m.n}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="mo-head">
                      <h3 className="serif mo-title">{m.title}</h3>
                      <Status kind={STATUS_KIND[m.status] || "draft"}>{t(stageKey)}</Status>
                    </div>
                    <p className="mo-summary">{m.summary}</p>
                    <div className="mo-meta">
                      <span><Icon name="user" size={13}/> {m.sponsor}</span>
                      <span className="divider-dot"/>
                      <span className="mono"><Icon name="calendar" size={13}/> {m.date}</span>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="ad-empty" style={{ padding: "60px 0" }}>
                <Icon name="gavel" size={32}/>
                <p>{q || status !== "All" ? t("motions.noMatch") : t("motions.nonePublished")}</p>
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
